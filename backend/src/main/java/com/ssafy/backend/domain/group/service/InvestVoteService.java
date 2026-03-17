package com.ssafy.backend.domain.group.service;

import com.ssafy.backend.domain.group.dto.GroupVoteDetailResponse;
import com.ssafy.backend.domain.group.dto.GroupVoteMemberStatusResponse;
import com.ssafy.backend.domain.group.dto.GroupVoteSummaryResponse;
import com.ssafy.backend.domain.group.entity.Group;
import com.ssafy.backend.domain.group.entity.GroupMember;
import com.ssafy.backend.domain.group.entity.InvestVote;
import com.ssafy.backend.domain.group.entity.InvestVoteRecord;
import com.ssafy.backend.domain.group.entity.enums.GroupStatus;
import com.ssafy.backend.domain.group.entity.enums.VoteStatus;
import com.ssafy.backend.domain.group.repository.GroupMemberRepository;
import com.ssafy.backend.domain.group.repository.GroupRepository;
import com.ssafy.backend.domain.group.repository.InvestVoteRecordRepository;
import com.ssafy.backend.domain.group.repository.InvestVoteRepository;
import com.ssafy.backend.domain.member.repository.MemberRepository;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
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
    private final MemberRepository memberRepository;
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
        validateGroupMember(group, proposerUserKey);

        long balance = group.getCashBalance();
        if (balance < amount) {
            throw new IllegalStateException("그룹 예수금이 부족합니다. 현재 예수금: " + balance + "원");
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

        return vote;
    }

    @Transactional
    public void vote(String userKey, Long voteId, boolean agreed) {
        InvestVote vote = getInvestVote(voteId);
        if (vote.getStatus() != VoteStatus.IN_PROGRESS) {
            throw new IllegalStateException("이미 종료된 투자 제안입니다.");
        }

        Group group = vote.getGroup();
        validateGroupMember(group, userKey);
        if (investVoteRecordRepository.existsByInvestVoteAndUserKey(vote, userKey)) {
            throw new IllegalStateException("이미 투표에 참여했습니다.");
        }

        investVoteRecordRepository.save(
                InvestVoteRecord.builder()
                        .investVote(vote)
                        .userKey(userKey)
                        .agreed(agreed)
                        .build()
        );

        if (!agreed) {
            rejectVote(vote, "한 명이라도 반대하면 투자 제안은 종료됩니다.");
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
            throw new IllegalStateException("그룹 리더만 최종 실행을 확정할 수 있습니다.");
        }
        if (vote.getStatus() != VoteStatus.AWAITING_EXECUTION_CONFIRM) {
            throw new IllegalStateException("최종 확정 대기 상태의 제안만 실행할 수 있습니다.");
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
    public List<GroupVoteSummaryResponse> getVotes(Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("그룹을 찾을 수 없습니다."));

        int totalMembers = (int) groupMemberRepository.countByGroup(group);
        return investVoteRepository.findByGroupOrderByCreatedAtDesc(group).stream()
                .map(vote -> toVoteSummary(vote, totalMembers))
                .toList();
    }

    @Transactional(readOnly = true)
    public GroupVoteDetailResponse getVoteDetail(Long voteId) {
        InvestVote vote = getInvestVote(voteId);
        Group group = vote.getGroup();
        List<GroupMember> members = groupMemberRepository.findByGroup(group);
        List<InvestVoteRecord> records = investVoteRecordRepository.findByInvestVote(vote);

        Map<String, Boolean> voteMap = records.stream()
                .collect(Collectors.toMap(InvestVoteRecord::getUserKey, InvestVoteRecord::getAgreed));

        int totalMembers = members.size();
        int agreedCount = (int) records.stream().filter(InvestVoteRecord::getAgreed).count();
        int rejectedCount = (int) records.stream().filter(record -> !record.getAgreed()).count();
        int pendingCount = Math.max(totalMembers - agreedCount - rejectedCount, 0);

        List<GroupVoteMemberStatusResponse> memberStatuses = members.stream()
                .map(member -> GroupVoteMemberStatusResponse.builder()
                        .userKey(member.getUserKey())
                        .userId(member.getUserId())
                        .name(memberRepository.findByUserKey(member.getUserKey())
                                .map(found -> found.getUserName() != null ? found.getUserName() : found.getUserId())
                                .orElse(member.getUserId()))
                        .role(group.getLeaderUserKey().equals(member.getUserKey()) ? "LEADER" : "MEMBER")
                        .voteStatus(resolveVoteStatus(voteMap, member.getUserKey()))
                        .build())
                .toList();

        return GroupVoteDetailResponse.builder()
                .voteId(vote.getId())
                .groupId(group.getId())
                .title(vote.getTitle())
                .stockCode(vote.getStockCode())
                .stockName(vote.getStockName())
                .amount(vote.getAmount())
                .reason(vote.getReason() == null ? "" : vote.getReason())
                .proposerUserKey(vote.getProposerUserKey())
                .status(vote.getStatus().name())
                .totalMembers(totalMembers)
                .agreedCount(agreedCount)
                .rejectedCount(rejectedCount)
                .pendingCount(pendingCount)
                .createdAt(vote.getCreatedAt())
                .completedAt(vote.getCompletedAt())
                .members(memberStatuses)
                .build();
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
                        "message", "전원 찬성이 완료되었습니다. 리더의 최종 실행 확정이 필요합니다."
                )
        );
    }

    private void executeInvestment(InvestVote vote, Group group) {
        long balance = group.getCashBalance();
        if (balance < vote.getAmount()) {
            throw new IllegalStateException("최종 실행 시점에 그룹 예수금이 부족합니다. 현재 예수금: " + balance + "원");
        }

        group.setCashBalance(group.getCashBalance() - vote.getAmount());
        groupRepository.save(group);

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
                        "cashBalance", group.getCashBalance(),
                        "status", vote.getStatus().name(),
                        "message", "그룹 예수금 차감과 최종 실행이 완료되었습니다."
                )
        );
    }

    private InvestVote getInvestVote(Long voteId) {
        return investVoteRepository.findById(voteId)
                .orElseThrow(() -> new IllegalArgumentException("투자 제안 정보를 찾을 수 없습니다."));
    }

    private Group getActiveGroup(Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("그룹을 찾을 수 없습니다: " + groupId));
        if (group.getStatus() == GroupStatus.DISSOLVED) {
            throw new IllegalStateException("이미 해산된 그룹입니다.");
        }
        return group;
    }

    private void validateGroupMember(Group group, String userKey) {
        if (!groupMemberRepository.existsByGroupAndUserKey(group, userKey)) {
            throw new IllegalStateException("그룹 멤버만 요청할 수 있습니다.");
        }
    }

    private GroupVoteSummaryResponse toVoteSummary(InvestVote vote, int totalMembers) {
        int agreedCount = (int) investVoteRecordRepository.countByInvestVoteAndAgreed(vote, true);
        int rejectedCount = (int) investVoteRecordRepository.countByInvestVoteAndAgreed(vote, false);
        int pendingCount = Math.max(totalMembers - agreedCount - rejectedCount, 0);

        return GroupVoteSummaryResponse.builder()
                .voteId(vote.getId())
                .title(vote.getTitle())
                .stockCode(vote.getStockCode())
                .stockName(vote.getStockName())
                .amount(vote.getAmount())
                .status(vote.getStatus().name())
                .proposerUserKey(vote.getProposerUserKey())
                .agreedCount(agreedCount)
                .pendingCount(pendingCount)
                .totalMembers(totalMembers)
                .createdAt(vote.getCreatedAt())
                .completedAt(vote.getCompletedAt())
                .build();
    }

    private String resolveVoteStatus(Map<String, Boolean> voteMap, String userKey) {
        if (!voteMap.containsKey(userKey)) {
            return "PENDING";
        }
        return voteMap.get(userKey) ? "APPROVED" : "REJECTED";
    }
}
