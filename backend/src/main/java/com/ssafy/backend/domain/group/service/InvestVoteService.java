package com.ssafy.backend.domain.group.service;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.service.DemandDepositService;
import com.ssafy.backend.domain.group.entity.Group;
import com.ssafy.backend.domain.group.entity.InvestVote;
import com.ssafy.backend.domain.group.entity.InvestVoteRecord;
import com.ssafy.backend.domain.group.entity.enums.GroupStatus;
import com.ssafy.backend.domain.group.entity.enums.VoteStatus;
import com.ssafy.backend.domain.group.repository.GroupMemberRepository;
import com.ssafy.backend.domain.group.repository.GroupRepository;
import com.ssafy.backend.domain.group.repository.InvestVoteRecordRepository;
import com.ssafy.backend.domain.group.repository.InvestVoteRepository;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class InvestVoteService {

    private final InvestVoteRepository investVoteRepository;
    private final InvestVoteRecordRepository investVoteRecordRepository;
    private final GroupRepository groupRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final DemandDepositService depositService;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public InvestVote propose(
            String proposerUserKey,
            Long groupId,
            String title,
            String stockCode,
            String stockName,
            Long amount,
            String reason
    ) {
        Group group = getActiveGroup(groupId);

        if (!groupMemberRepository.existsByGroupAndUserKey(group, proposerUserKey)) {
            throw new IllegalStateException("그룹 멤버만 투자 제안을 등록할 수 있습니다.");
        }

        long balance = getGroupBalance(group);
        if (balance < amount) {
            throw new IllegalStateException("그룹 계좌 잔액이 부족합니다. 현재 잔액: " + balance + "원");
        }

        InvestVote vote = investVoteRepository.save(
                InvestVote.builder()
                        .group(group)
                        .proposerUserKey(proposerUserKey)
                        .title(title)
                        .stockCode(stockCode)
                        .stockName(stockName)
                        .amount(amount)
                        .reason(reason)
                        .status(VoteStatus.IN_PROGRESS)
                        .build()
        );

        long totalMembers = groupMemberRepository.countByGroup(group);
        Map<String, Object> payload = new HashMap<>();
        payload.put("event", "INVEST_PROPOSED");
        payload.put("voteId", vote.getId());
        payload.put("groupId", groupId);
        payload.put("title", title);
        payload.put("stockCode", stockCode);
        payload.put("stockName", stockName);
        payload.put("amount", amount);
        payload.put("reason", reason == null ? "" : reason);
        payload.put("proposer", proposerUserKey);
        payload.put("totalMembers", totalMembers);
        payload.put("agreedCount", 0);
        payload.put("status", vote.getStatus().name());
        messagingTemplate.convertAndSend("/topic/group/" + groupId + "/invest-vote", payload);

        log.info("투자 제안 등록: groupId={}, voteId={}, stock={}, amount={}", groupId, vote.getId(), stockCode, amount);
        return vote;
    }

    @Transactional
    public void vote(String userKey, Long voteId, boolean agreed) {
        InvestVote vote = getInvestVote(voteId);
        if (vote.getStatus() != VoteStatus.IN_PROGRESS) {
            throw new IllegalStateException("진행 중인 투자 제안에만 투표할 수 있습니다.");
        }

        Group group = vote.getGroup();
        if (!groupMemberRepository.existsByGroupAndUserKey(group, userKey)) {
            throw new IllegalStateException("그룹 멤버만 투표할 수 있습니다.");
        }
        if (investVoteRecordRepository.existsByInvestVoteAndUserKey(vote, userKey)) {
            throw new IllegalStateException("이미 투표를 완료했습니다.");
        }

        investVoteRecordRepository.save(
                InvestVoteRecord.builder()
                        .investVote(vote)
                        .userKey(userKey)
                        .agreed(agreed)
                        .build()
        );

        if (!agreed) {
            rejectVote(vote, "반대 투표가 발생하여 투자 제안이 종료되었습니다.");
            return;
        }

        long totalMembers = groupMemberRepository.countByGroup(group);
        long agreedCount = investVoteRecordRepository.countByInvestVoteAndAgreed(vote, true);

        if (agreedCount == totalMembers) {
            markAwaitingExecutionConfirm(vote);
            return;
        }

        messagingTemplate.convertAndSend(
                "/topic/group/" + group.getId() + "/invest-vote",
                Map.of(
                        "event", "INVEST_VOTE_UPDATED",
                        "voteId", voteId,
                        "groupId", group.getId(),
                        "totalMembers", totalMembers,
                        "agreedCount", agreedCount,
                        "status", vote.getStatus().name()
                )
        );
    }

    @Transactional
    public void confirmExecution(String userKey, Long voteId, boolean confirmed) {
        InvestVote vote = getInvestVote(voteId);
        Group group = vote.getGroup();

        if (!group.getLeaderUserKey().equals(userKey)) {
            throw new IllegalStateException("최종 실행 확정은 그룹 리더만 할 수 있습니다.");
        }
        if (vote.getStatus() != VoteStatus.AWAITING_EXECUTION_CONFIRM) {
            throw new IllegalStateException("최종 실행 확인 대기 상태의 제안만 확정할 수 있습니다.");
        }

        if (!confirmed) {
            vote.setStatus(VoteStatus.CANCELED);
            vote.setCompletedAt(LocalDateTime.now());
            investVoteRepository.save(vote);

            messagingTemplate.convertAndSend(
                    "/topic/group/" + group.getId() + "/invest-vote",
                    Map.of(
                            "event", "INVEST_EXECUTION_CANCELED",
                            "voteId", vote.getId(),
                            "groupId", group.getId(),
                            "status", vote.getStatus().name(),
                            "message", "리더가 최종 실행을 취소했습니다."
                    )
            );
            return;
        }

        executeInvestment(vote, group);
    }

    @Transactional(readOnly = true)
    public List<InvestVote> getVotes(Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("그룹을 찾을 수 없습니다."));
        return investVoteRepository.findByGroupOrderByCreatedAtDesc(group);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getVoteDetail(Long voteId) {
        InvestVote vote = getInvestVote(voteId);
        long totalMembers = groupMemberRepository.countByGroup(vote.getGroup());
        long agreedCount = investVoteRecordRepository.countByInvestVoteAndAgreed(vote, true);

        Map<String, Object> detail = new HashMap<>();
        detail.put("voteId", vote.getId());
        detail.put("groupId", vote.getGroup().getId());
        detail.put("title", vote.getTitle());
        detail.put("stockCode", vote.getStockCode());
        detail.put("stockName", vote.getStockName());
        detail.put("amount", vote.getAmount());
        detail.put("reason", vote.getReason() == null ? "" : vote.getReason());
        detail.put("proposer", vote.getProposerUserKey());
        detail.put("status", vote.getStatus().name());
        detail.put("totalMembers", totalMembers);
        detail.put("agreedCount", agreedCount);
        detail.put("createdAt", vote.getCreatedAt().toString());
        detail.put("completedAt", vote.getCompletedAt() == null ? null : vote.getCompletedAt().toString());
        return detail;
    }

    private void rejectVote(InvestVote vote, String reason) {
        vote.setStatus(VoteStatus.REJECTED);
        vote.setCompletedAt(LocalDateTime.now());
        investVoteRepository.save(vote);

        messagingTemplate.convertAndSend(
                "/topic/group/" + vote.getGroup().getId() + "/invest-vote",
                Map.of(
                        "event", "INVEST_VOTE_REJECTED",
                        "voteId", vote.getId(),
                        "groupId", vote.getGroup().getId(),
                        "reason", reason,
                        "status", vote.getStatus().name()
                )
        );

        log.info("투자 제안 무효: voteId={}, reason={}", vote.getId(), reason);
    }

    private void markAwaitingExecutionConfirm(InvestVote vote) {
        vote.setStatus(VoteStatus.AWAITING_EXECUTION_CONFIRM);
        investVoteRepository.save(vote);

        long totalMembers = groupMemberRepository.countByGroup(vote.getGroup());
        messagingTemplate.convertAndSend(
                "/topic/group/" + vote.getGroup().getId() + "/invest-vote",
                Map.of(
                        "event", "INVEST_VOTE_UNANIMOUS_APPROVED",
                        "voteId", vote.getId(),
                        "groupId", vote.getGroup().getId(),
                        "totalMembers", totalMembers,
                        "agreedCount", totalMembers,
                        "status", vote.getStatus().name(),
                        "message", "만장일치가 완료되었습니다. 리더의 최종 실행 확인을 기다립니다."
                )
        );

        log.info("투자 제안 만장일치 완료: voteId={}", vote.getId());
    }

    private void executeInvestment(InvestVote vote, Group group) {
        Account groupAccount = group.getAccount();
        long balance = getGroupBalance(group);
        if (balance < vote.getAmount()) {
            throw new IllegalStateException("최종 실행 시점에 그룹 계좌 잔액이 부족합니다. 현재 잔액: " + balance + "원");
        }

        depositService.withdraw(
                group.getLeaderUserKey(),
                groupAccount.getAccountNo(),
                String.valueOf(vote.getAmount()),
                "[투자] " + vote.getStockName() + " " + vote.getAmount() + "원"
        );

        vote.setStatus(VoteStatus.EXECUTED);
        vote.setCompletedAt(LocalDateTime.now());
        investVoteRepository.save(vote);

        messagingTemplate.convertAndSend(
                "/topic/group/" + group.getId() + "/invest-vote",
                Map.of(
                        "event", "INVEST_EXECUTION_CONFIRMED",
                        "voteId", vote.getId(),
                        "groupId", group.getId(),
                        "stockCode", vote.getStockCode(),
                        "stockName", vote.getStockName(),
                        "amount", vote.getAmount(),
                        "status", vote.getStatus().name(),
                        "message", "최종 실행이 확정되어 실제 투자 금액이 출금되었습니다."
                )
        );

        log.info("투자 실행 완료: voteId={}, stock={}, amount={}", vote.getId(), vote.getStockCode(), vote.getAmount());
    }

    private InvestVote getInvestVote(Long voteId) {
        return investVoteRepository.findById(voteId)
                .orElseThrow(() -> new IllegalArgumentException("투자 제안을 찾을 수 없습니다."));
    }

    private Group getActiveGroup(Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("그룹을 찾을 수 없습니다: " + groupId));
        if (group.getStatus() == GroupStatus.DISSOLVED) {
            throw new IllegalStateException("이미 해산된 그룹입니다.");
        }
        return group;
    }

    private long getGroupBalance(Group group) {
        Map<String, Object> balanceRes = depositService.getBalance(
                group.getLeaderUserKey(),
                group.getAccount().getAccountNo()
        );
        return extractBalance(balanceRes);
    }

    @SuppressWarnings("unchecked")
    private long extractBalance(Map<String, Object> balanceRes) {
        try {
            Object rec = balanceRes.get("REC");
            if (rec instanceof Map) {
                Object balance = ((Map<String, Object>) rec).get("accountBalance");
                if (balance != null) {
                    return Long.parseLong(balance.toString());
                }
            }
        } catch (Exception e) {
            log.warn("그룹 계좌 잔액 조회 실패: {}", e.getMessage());
        }
        return 0L;
    }
}
