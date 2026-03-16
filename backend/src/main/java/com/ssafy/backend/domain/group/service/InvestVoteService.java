package com.ssafy.backend.domain.group.service;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.entity.enums.AccountType;
import com.ssafy.backend.domain.account.repository.AccountRepository;
import com.ssafy.backend.domain.account.service.DemandDepositService;
import com.ssafy.backend.domain.group.entity.*;
import com.ssafy.backend.domain.group.entity.enums.GroupStatus;
import com.ssafy.backend.domain.group.entity.enums.VoteStatus;
import com.ssafy.backend.domain.group.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class InvestVoteService {

    private final InvestVoteRepository investVoteRepository;
    private final InvestVoteRecordRepository investVoteRecordRepository;
    private final GroupRepository groupRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final AccountRepository accountRepository;
    private final DemandDepositService depositService;
    private final SimpMessagingTemplate messagingTemplate;

    // ============================================================
    // 투자 제안 등록
    // ============================================================
    @Transactional
    public InvestVote propose(String proposerUserKey, Long groupId,
                              String title, String stockCode, String stockName,
                              Long amount, String reason) {

        Group group = getActiveGroup(groupId);

        // 모임 멤버인지 확인
        if (!groupMemberRepository.existsByGroupAndUserKey(group, proposerUserKey)) {
            throw new IllegalStateException("모임 멤버만 투자를 제안할 수 있습니다.");
        }

        // 모임 계좌 잔액 확인
        Account groupAccount = group.getAccount();
        Map<String, Object> balanceRes = depositService.getBalance(group.getLeaderUserKey(), groupAccount.getAccountNo());
        long balance = extractBalance(balanceRes);
        if (balance < amount) {
            throw new IllegalStateException("모임 계좌 잔액이 부족합니다. 현재 잔액: " + balance + "원");
        }

        InvestVote vote = InvestVote.builder()
                .group(group)
                .proposerUserKey(proposerUserKey)
                .title(title)
                .stockCode(stockCode)
                .stockName(stockName)
                .amount(amount)
                .reason(reason)
                .status(VoteStatus.IN_PROGRESS)
                .build();
        investVoteRepository.save(vote);

        long totalMembers = groupMemberRepository.countByGroup(group);

        // WebSocket 브로드캐스트 — 새 투자 제안 전체 공개
        Map<String, Object> proposedMsg = new HashMap<>();
        proposedMsg.put("event",        "INVEST_PROPOSED");
        proposedMsg.put("voteId",       vote.getId());
        proposedMsg.put("groupId",      groupId);
        proposedMsg.put("title",        title);
        proposedMsg.put("stockCode",    stockCode);
        proposedMsg.put("stockName",    stockName);
        proposedMsg.put("amount",       amount);
        proposedMsg.put("reason",       reason != null ? reason : "");
        proposedMsg.put("proposer",     proposerUserKey);
        proposedMsg.put("totalMembers", totalMembers);
        proposedMsg.put("agreedCount",  0);
        proposedMsg.put("status",       vote.getStatus().name());
        messagingTemplate.convertAndSend("/topic/group/" + groupId + "/invest-vote", (Object) proposedMsg);

        log.info("투자 제안 등록: groupId={}, voteId={}, stock={}, amount={}", groupId, vote.getId(), stockCode, amount);
        return vote;
    }

    // ============================================================
    // 투자 제안 투표
    // ============================================================
    @Transactional
    public void vote(String userKey, Long voteId, boolean agreed) {
        InvestVote vote = investVoteRepository.findById(voteId)
                .orElseThrow(() -> new IllegalArgumentException("투자 제안을 찾을 수 없습니다."));

        if (vote.getStatus() != VoteStatus.IN_PROGRESS) {
            throw new IllegalStateException("진행 중인 투표가 아닙니다.");
        }

        Group group = vote.getGroup();

        if (!groupMemberRepository.existsByGroupAndUserKey(group, userKey)) {
            throw new IllegalStateException("모임 멤버가 아닙니다.");
        }
        if (investVoteRecordRepository.existsByInvestVoteAndUserKey(vote, userKey)) {
            throw new IllegalStateException("이미 투표하셨습니다.");
        }

        investVoteRecordRepository.save(InvestVoteRecord.builder()
                .investVote(vote)
                .userKey(userKey)
                .agreed(agreed)
                .build());

        if (!agreed) {
            rejectVote(vote, "반대표 발생으로 투자 제안이 무효 처리되었습니다.");
            return;
        }

        long totalMembers = groupMemberRepository.countByGroup(group);
        long agreedCount  = investVoteRecordRepository.countByInvestVoteAndAgreed(vote, true);

        if (agreedCount == totalMembers) {
            approveVote(vote, group);
        } else {
            // 진행 중 — 현황 브로드캐스트
            messagingTemplate.convertAndSend(
                    "/topic/group/" + group.getId() + "/invest-vote",
                    (Object) Map.of(
                            "event",        "INVEST_VOTE_UPDATED",
                            "voteId",       voteId,
                            "groupId",      group.getId(),
                            "totalMembers", totalMembers,
                            "agreedCount",  agreedCount,
                            "status",       vote.getStatus().name()
                    )
            );
        }
    }

    // ============================================================
    // 투자 제안 목록 조회
    // ============================================================
    @Transactional(readOnly = true)
    public List<InvestVote> getVotes(Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("모임을 찾을 수 없습니다."));
        return investVoteRepository.findByGroupOrderByCreatedAtDesc(group);
    }

    // ============================================================
    // 투자 제안 단건 조회
    // ============================================================
    @Transactional(readOnly = true)
    public Map<String, Object> getVoteDetail(Long voteId) {
        InvestVote vote = investVoteRepository.findById(voteId)
                .orElseThrow(() -> new IllegalArgumentException("투자 제안을 찾을 수 없습니다."));

        long totalMembers = groupMemberRepository.countByGroup(vote.getGroup());
        long agreedCount  = investVoteRecordRepository.countByInvestVoteAndAgreed(vote, true);

        Map<String, Object> detail = new HashMap<>();
        detail.put("voteId",       vote.getId());
        detail.put("groupId",      vote.getGroup().getId());
        detail.put("title",        vote.getTitle());
        detail.put("stockCode",    vote.getStockCode());
        detail.put("stockName",    vote.getStockName());
        detail.put("amount",       vote.getAmount());
        detail.put("reason",       vote.getReason() != null ? vote.getReason() : "");
        detail.put("proposer",     vote.getProposerUserKey());
        detail.put("status",       vote.getStatus().name());
        detail.put("totalMembers", totalMembers);
        detail.put("agreedCount",  agreedCount);
        detail.put("createdAt",    vote.getCreatedAt().toString());
        return detail;
    }

    // ============================================================
    // 내부 — 투표 무효
    // ============================================================
    private void rejectVote(InvestVote vote, String reason) {
        vote.setStatus(VoteStatus.REJECTED);
        vote.setCompletedAt(LocalDateTime.now());
        investVoteRepository.save(vote);

        messagingTemplate.convertAndSend(
                "/topic/group/" + vote.getGroup().getId() + "/invest-vote",
                (Object) Map.of(
                        "event",   "INVEST_VOTE_REJECTED",
                        "voteId",  vote.getId(),
                        "groupId", vote.getGroup().getId(),
                        "reason",  reason,
                        "status",  vote.getStatus().name()
                )
        );

        log.info("투자 제안 무효: voteId={}, reason={}", vote.getId(), reason);
    }

    // ============================================================
    // 내부 — 투표 가결 → 모임 계좌에서 출금
    // ============================================================
    private void approveVote(InvestVote vote, Group group) {
        vote.setStatus(VoteStatus.APPROVED);
        vote.setCompletedAt(LocalDateTime.now());
        investVoteRepository.save(vote);

        Account groupAccount = group.getAccount();

        // 모임 계좌에서 투자 금액 출금
        depositService.withdraw(
                group.getLeaderUserKey(),
                groupAccount.getAccountNo(),
                String.valueOf(vote.getAmount()),
                "[투자] " + vote.getStockName() + " " + vote.getAmount() + "원"
        );

        messagingTemplate.convertAndSend(
                "/topic/group/" + group.getId() + "/invest-vote",
                (Object) Map.of(
                        "event",     "INVEST_VOTE_APPROVED",
                        "voteId",    vote.getId(),
                        "groupId",   group.getId(),
                        "stockCode", vote.getStockCode(),
                        "stockName", vote.getStockName(),
                        "amount",    vote.getAmount(),
                        "status",    vote.getStatus().name(),
                        "message",   "만장일치로 " + vote.getStockName() + " " + vote.getAmount() + "원 투자가 결정되었습니다."
                )
        );

        log.info("투자 결정: voteId={}, stock={}, amount={}", vote.getId(), vote.getStockCode(), vote.getAmount());
    }

    // ============================================================
    // 내부 유틸
    // ============================================================
    private Group getActiveGroup(Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("모임을 찾을 수 없습니다: " + groupId));
        if (group.getStatus() == GroupStatus.DISSOLVED) {
            throw new IllegalStateException("이미 해지된 모임입니다.");
        }
        return group;
    }

    @SuppressWarnings("unchecked")
    private long extractBalance(Map<String, Object> balanceRes) {
        try {
            Object rec = balanceRes.get("REC");
            if (rec instanceof Map) {
                Object balance = ((Map<String, Object>) rec).get("accountBalance");
                if (balance != null) return Long.parseLong(balance.toString());
            }
        } catch (Exception e) {
            log.warn("잔액 파싱 실패: {}", e.getMessage());
        }
        return 0L;
    }
}
