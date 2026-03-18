package com.ssafy.backend.domain.group.service;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.entity.enums.AccountType;
import com.ssafy.backend.domain.account.repository.AccountRepository;
import com.ssafy.backend.domain.account.service.DemandDepositService;
import com.ssafy.backend.domain.group.dto.GroupHomeMemberResponse;
import com.ssafy.backend.domain.group.dto.GroupHomeProposalResponse;
import com.ssafy.backend.domain.group.dto.GroupHomeResponse;
import com.ssafy.backend.domain.group.entity.DissolutionVote;
import com.ssafy.backend.domain.group.entity.DissolutionVoteRecord;
import com.ssafy.backend.domain.group.entity.Group;
import com.ssafy.backend.domain.group.entity.GroupInvitation;
import com.ssafy.backend.domain.group.entity.GroupMember;
import com.ssafy.backend.domain.group.entity.enums.GroupStatus;
import com.ssafy.backend.domain.group.entity.enums.InvitationStatus;
import com.ssafy.backend.domain.group.entity.enums.VoteStatus;
import com.ssafy.backend.domain.group.repository.DissolutionVoteRecordRepository;
import com.ssafy.backend.domain.group.repository.DissolutionVoteRepository;
import com.ssafy.backend.domain.group.repository.GroupInvitationRepository;
import com.ssafy.backend.domain.group.repository.GroupMemberRepository;
import com.ssafy.backend.domain.group.repository.GroupRepository;
import com.ssafy.backend.domain.group.repository.InvestVoteRecordRepository;
import com.ssafy.backend.domain.group.repository.InvestVoteRepository;
import com.ssafy.backend.domain.member.entity.Member;
import com.ssafy.backend.domain.member.repository.MemberRepository;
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
public class GroupService {

    private static final int MAX_GROUPS_PER_LEADER = 5;
    private static final int MAX_GROUP_MEMBER_COUNT = 6;

    private final GroupRepository groupRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final GroupInvitationRepository invitationRepository;
    private final DissolutionVoteRepository voteRepository;
    private final DissolutionVoteRecordRepository voteRecordRepository;
    private final InvestVoteRepository investVoteRepository;
    private final InvestVoteRecordRepository investVoteRecordRepository;
    private final AccountRepository accountRepository;
    private final MemberRepository memberRepository;
    private final DemandDepositService depositService;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public Group createGroup(String leaderUserKey, String groupName) {
        long activeCount = groupRepository.countByLeaderUserKeyAndStatusNot(leaderUserKey, GroupStatus.DISSOLVED);
        if (activeCount >= MAX_GROUPS_PER_LEADER) {
            throw new IllegalStateException("리더는 최대 " + MAX_GROUPS_PER_LEADER + "개의 활성 그룹만 만들 수 있습니다.");
        }

        Member leader = memberRepository.findByUserKey(leaderUserKey)
                .orElseThrow(() -> new IllegalArgumentException("리더 회원 정보를 찾을 수 없습니다."));

        Group group = groupRepository.save(
                Group.builder()
                        .groupName(groupName)
                        .leaderUserKey(leaderUserKey)
                        .stockAccountNumber(generateStockAccountNumber())
                        .stockAccountName(groupName + " 그룹 주식계좌")
                        .cashBalance(0L)
                        .status(GroupStatus.ACTIVE)
                        .build()
        );

        groupMemberRepository.save(
                GroupMember.builder()
                        .group(group)
                        .userKey(leaderUserKey)
                        .userId(leader.getUserId())
                        .build()
        );

        log.info("그룹 생성 완료: groupId={}, leaderUserKey={}", group.getId(), leaderUserKey);
        return group;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getMyGroups(String userKey) {
        return groupMemberRepository.findByUserKey(userKey).stream()
                .map(GroupMember::getGroup)
                .filter(group -> group.getStatus() != GroupStatus.DISSOLVED)
                .map(this::toGroupSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public GroupHomeResponse getGroupHome(String userKey, Long groupId) {
        Group group = getActiveGroup(groupId);
        validateGroupMember(group, userKey);

        List<GroupMember> members = groupMemberRepository.findByGroup(group);
        int totalMembers = members.size();

        List<GroupHomeMemberResponse> memberResponses = members.stream()
                .map(member -> GroupHomeMemberResponse.builder()
                        .userKey(member.getUserKey())
                        .userId(member.getUserId())
                        .name(resolveMemberName(member))
                        .role(group.getLeaderUserKey().equals(member.getUserKey()) ? "LEADER" : "MEMBER")
                        .build())
                .toList();

        List<GroupHomeProposalResponse> recentProposals = investVoteRepository.findTop5ByGroupOrderByCreatedAtDesc(group).stream()
                .map(vote -> {
                    int agreedCount = (int) investVoteRecordRepository.countByInvestVoteAndAgreed(vote, true);
                    int rejectedCount = (int) investVoteRecordRepository.countByInvestVoteAndAgreed(vote, false);
                    int pendingCount = Math.max(totalMembers - agreedCount - rejectedCount, 0);

                    return GroupHomeProposalResponse.builder()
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
                })
                .toList();

        return GroupHomeResponse.builder()
                .groupId(group.getId())
                .groupName(group.getGroupName())
                .leaderUserKey(group.getLeaderUserKey())
                .stockAccountNumber(group.getStockAccountNumber())
                .stockAccountName(group.getStockAccountName())
                .cashBalance(group.getCashBalance())
                .memberCount(totalMembers)
                .leader(group.getLeaderUserKey().equals(userKey))
                .status(group.getStatus().name())
                .createdAt(group.getCreatedAt())
                .members(memberResponses)
                .recentProposals(recentProposals)
                .build();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getMyAccounts(String userKey) {
        Account personal = accountRepository.findByUserKeyAndAccountType(userKey, AccountType.PERSONAL).orElse(null);

        Map<String, Object> personalSummary = new HashMap<>();
        if (personal != null) {
            personalSummary.put("accountNo", personal.getAccountNo());
            personalSummary.put("accountName", personal.getAccountName());
            personalSummary.put("accountType", personal.getAccountType());
            personalSummary.put("currency", personal.getCurrency());
        }

        List<Map<String, Object>> groups = groupMemberRepository.findByUserKey(userKey).stream()
                .map(GroupMember::getGroup)
                .filter(group -> group.getStatus() != GroupStatus.DISSOLVED)
                .map(this::toGroupSummary)
                .toList();

        return Map.of(
                "personal", personalSummary,
                "groups", groups
        );
    }

    @Transactional
    public Map<String, Object> fundGroupCash(String userKey, Long groupId, long amount) {
        Group group = getActiveGroup(groupId);
        validateGroupMember(group, userKey);

        if (amount <= 0L) {
            throw new IllegalArgumentException("충전 금액은 0보다 커야 합니다.");
        }

        Account personalAccount = accountRepository.findByUserKeyAndAccountType(userKey, AccountType.PERSONAL)
                .orElseThrow(() -> new IllegalStateException("먼저 PERSONAL 계좌를 개설해야 합니다."));

        Map<String, Object> response = depositService.withdraw(
                userKey,
                personalAccount.getAccountNo(),
                String.valueOf(amount),
                "그룹 예수금 충전"
        );
        validateFinanceResponse(response);

        group.setCashBalance(group.getCashBalance() + amount);
        groupRepository.save(group);

        messagingTemplate.convertAndSend(
                "/topic/group/" + groupId + "/cash",
                Map.of(
                        "event", "GROUP_CASH_FUNDED",
                        "groupId", groupId,
                        "userKey", userKey,
                        "amount", amount,
                        "cashBalance", group.getCashBalance()
                )
        );

        return Map.of(
                "groupId", groupId,
                "stockAccountNumber", group.getStockAccountNumber(),
                "fundedAmount", amount,
                "cashBalance", group.getCashBalance()
        );
    }

    @Transactional
    public GroupInvitation invite(String leaderUserKey, Long groupId, String inviteeUserId) {
        Group group = getActiveGroup(groupId);
        if (!group.getLeaderUserKey().equals(leaderUserKey)) {
            throw new IllegalStateException("그룹 리더만 초대할 수 있습니다.");
        }

        Member invitee = memberRepository.findByUserId(inviteeUserId)
                .orElseThrow(() -> new IllegalArgumentException("초대 대상 회원을 찾을 수 없습니다: " + inviteeUserId));

        validateGroupCapacityForInvitation(group);

        if (groupMemberRepository.existsByGroupAndUserKey(group, invitee.getUserKey())) {
            throw new IllegalStateException("이미 그룹에 참여 중인 회원입니다.");
        }
        if (invitationRepository.existsByGroupAndInviteeUserIdAndStatus(group, inviteeUserId, InvitationStatus.PENDING)) {
            throw new IllegalStateException("이미 대기 중인 초대가 있습니다.");
        }

        GroupInvitation invitation = invitationRepository.save(
                GroupInvitation.builder()
                        .group(group)
                        .inviteeUserId(inviteeUserId)
                        .status(InvitationStatus.PENDING)
                        .build()
        );

        messagingTemplate.convertAndSend(
                "/topic/group/" + groupId + "/invite",
                Map.of(
                        "event", "GROUP_INVITATION_CREATED",
                        "groupId", groupId,
                        "invitationId", invitation.getId(),
                        "inviteeUserId", inviteeUserId
                )
        );

        return invitation;
    }

    @Transactional(readOnly = true)
    public List<GroupInvitation> getMyPendingInvitations(String userId) {
        return invitationRepository.findByInviteeUserIdAndStatus(userId, InvitationStatus.PENDING);
    }

    @Transactional
    public GroupMember acceptInvitation(String userKey, Long invitationId) {
        GroupInvitation invitation = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new IllegalArgumentException("초대 정보를 찾을 수 없습니다."));
        Member member = memberRepository.findByUserKey(userKey)
                .orElseThrow(() -> new IllegalArgumentException("회원 정보를 찾을 수 없습니다."));

        if (!invitation.getInviteeUserId().equals(member.getUserId())) {
            throw new IllegalStateException("자신에게 온 초대만 수락할 수 있습니다.");
        }
        if (invitation.getStatus() != InvitationStatus.PENDING) {
            throw new IllegalStateException("이미 처리된 초대입니다.");
        }

        if (groupMemberRepository.countByGroup(invitation.getGroup()) >= MAX_GROUP_MEMBER_COUNT) {
            throw new IllegalStateException("洹몃９ ?뺤썝??理쒕? " + MAX_GROUP_MEMBER_COUNT + "紐낆쓽 硫ㅻ쾭留?李몄뿬?????덉뒿?덈떎.");
        }

        invitation.setStatus(InvitationStatus.ACCEPTED);
        invitationRepository.save(invitation);

        GroupMember groupMember = groupMemberRepository.save(
                GroupMember.builder()
                        .group(invitation.getGroup())
                        .userKey(userKey)
                        .userId(member.getUserId())
                        .build()
        );

        messagingTemplate.convertAndSend(
                "/topic/group/" + invitation.getGroup().getId() + "/member",
                Map.of(
                        "event", "GROUP_MEMBER_JOINED",
                        "groupId", invitation.getGroup().getId(),
                        "userKey", userKey,
                        "userId", member.getUserId()
                )
        );

        return groupMember;
    }

    @Transactional
    public void rejectInvitation(String userKey, Long invitationId) {
        GroupInvitation invitation = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new IllegalArgumentException("초대 정보를 찾을 수 없습니다."));
        Member member = memberRepository.findByUserKey(userKey)
                .orElseThrow(() -> new IllegalArgumentException("회원 정보를 찾을 수 없습니다."));

        if (!invitation.getInviteeUserId().equals(member.getUserId())) {
            throw new IllegalStateException("자신에게 온 초대만 거절할 수 있습니다.");
        }
        if (invitation.getStatus() != InvitationStatus.PENDING) {
            throw new IllegalStateException("이미 처리된 초대입니다.");
        }

        invitation.setStatus(InvitationStatus.REJECTED);
        invitationRepository.save(invitation);
    }

    @Transactional
    public DissolutionVote proposeDissolution(String leaderUserKey, Long groupId, int deadlineDays) {
        if (deadlineDays < 1 || deadlineDays > 7) {
            throw new IllegalArgumentException("해산 투표 기간은 1일 이상 7일 이하만 가능합니다.");
        }

        Group group = getActiveGroup(groupId);
        if (!group.getLeaderUserKey().equals(leaderUserKey)) {
            throw new IllegalStateException("그룹 리더만 해산 투표를 시작할 수 있습니다.");
        }
        if (voteRepository.existsByGroupAndStatus(group, VoteStatus.IN_PROGRESS)) {
            throw new IllegalStateException("진행 중인 해산 투표가 있습니다.");
        }

        DissolutionVote vote = voteRepository.save(
                DissolutionVote.builder()
                        .group(group)
                        .status(VoteStatus.IN_PROGRESS)
                        .deadline(LocalDateTime.now().plusDays(deadlineDays))
                        .build()
        );

        group.setStatus(GroupStatus.DISSOLVING);
        groupRepository.save(group);

        long totalMembers = groupMemberRepository.countByGroup(group);
        messagingTemplate.convertAndSend(
                "/topic/group/" + groupId + "/vote",
                Map.of(
                        "event", "VOTE_STARTED",
                        "voteId", vote.getId(),
                        "groupId", groupId,
                        "deadline", vote.getDeadline().toString(),
                        "totalMembers", totalMembers,
                        "agreedCount", 0,
                        "status", vote.getStatus().name()
                )
        );

        return vote;
    }

    @Transactional
    public void vote(String userKey, Long voteId, boolean agreed) {
        DissolutionVote vote = voteRepository.findById(voteId)
                .orElseThrow(() -> new IllegalArgumentException("해산 투표 정보를 찾을 수 없습니다."));

        if (vote.getStatus() != VoteStatus.IN_PROGRESS) {
            throw new IllegalStateException("이미 종료된 해산 투표입니다.");
        }
        if (vote.getDeadline().isBefore(LocalDateTime.now())) {
            rejectVote(vote, "투표 기한이 지나 해산 투표가 종료되었습니다.");
            return;
        }

        Group group = vote.getGroup();
        validateGroupMember(group, userKey);
        if (voteRecordRepository.existsByVoteAndUserKey(vote, userKey)) {
            throw new IllegalStateException("이미 해산 투표에 참여했습니다.");
        }

        voteRecordRepository.save(
                DissolutionVoteRecord.builder()
                        .vote(vote)
                        .userKey(userKey)
                        .agreed(agreed)
                        .build()
        );

        if (!agreed) {
            rejectVote(vote, "한 명이라도 반대하면 해산 투표는 즉시 종료됩니다.");
            return;
        }

        long totalMembers = groupMemberRepository.countByGroup(group);
        long agreedCount = voteRecordRepository.countByVoteAndAgreed(vote, true);
        if (agreedCount == totalMembers) {
            approveVote(vote, group);
            return;
        }

        messagingTemplate.convertAndSend(
                "/topic/group/" + group.getId() + "/vote",
                Map.of(
                        "event", "VOTE_UPDATED",
                        "voteId", voteId,
                        "groupId", group.getId(),
                        "totalMembers", totalMembers,
                        "agreedCount", agreedCount,
                        "status", vote.getStatus().name()
                )
        );
    }

    @Transactional
    protected void approveVote(DissolutionVote vote, Group group) {
        vote.setStatus(VoteStatus.APPROVED);
        vote.setCompletedAt(LocalDateTime.now());
        voteRepository.save(vote);

        long balance = group.getCashBalance();
        if (balance > 0) {
            List<GroupMember> members = groupMemberRepository.findByGroup(group);
            long perMember = balance / members.size();

            for (GroupMember member : members) {
                Account personalAccount = accountRepository.findByUserKeyAndAccountType(member.getUserKey(), AccountType.PERSONAL)
                        .orElseThrow(() -> new IllegalStateException("정산 대상의 PERSONAL 계좌를 찾을 수 없습니다."));

                depositService.deposit(
                        member.getUserKey(),
                        personalAccount.getAccountNo(),
                        String.valueOf(perMember),
                        "그룹 해산 정산"
                );
            }
        }

        group.setCashBalance(0L);
        group.setStatus(GroupStatus.DISSOLVED);
        groupRepository.save(group);

        messagingTemplate.convertAndSend(
                "/topic/group/" + group.getId() + "/vote",
                Map.of(
                        "event", "VOTE_APPROVED",
                        "voteId", vote.getId(),
                        "groupId", group.getId(),
                        "status", vote.getStatus().name(),
                        "message", "그룹 해산이 확정되었습니다."
                )
        );
    }

    private void rejectVote(DissolutionVote vote, String reason) {
        vote.setStatus(VoteStatus.REJECTED);
        vote.setCompletedAt(LocalDateTime.now());
        voteRepository.save(vote);

        Group group = vote.getGroup();
        group.setStatus(GroupStatus.ACTIVE);
        groupRepository.save(group);

        messagingTemplate.convertAndSend(
                "/topic/group/" + group.getId() + "/vote",
                Map.of(
                        "event", "VOTE_REJECTED",
                        "voteId", vote.getId(),
                        "groupId", group.getId(),
                        "reason", reason,
                        "status", vote.getStatus().name()
                )
        );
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

    private void validateGroupCapacityForInvitation(Group group) {
        long currentMembers = groupMemberRepository.countByGroup(group);
        long pendingInvitations = invitationRepository.countByGroupAndStatus(group, InvitationStatus.PENDING);
        if (currentMembers + pendingInvitations >= MAX_GROUP_MEMBER_COUNT) {
            throw new IllegalStateException("洹몃９ ?뺤썝??理쒕? " + MAX_GROUP_MEMBER_COUNT + "紐낆쓽 硫ㅻ쾭留?李몄뿬?????덉뒿?덈떎.");
        }
    }

    private String resolveMemberName(GroupMember member) {
        return memberRepository.findByUserKey(member.getUserKey())
                .map(found -> found.getUserName() != null ? found.getUserName() : found.getUserId())
                .orElse(member.getUserId());
    }

    private String generateStockAccountNumber() {
        return "GSA-" + System.currentTimeMillis();
    }

    private Map<String, Object> toGroupSummary(Group group) {
        return Map.of(
                "groupId", group.getId(),
                "groupName", group.getGroupName(),
                "leaderUserKey", group.getLeaderUserKey(),
                "stockAccountNumber", group.getStockAccountNumber(),
                "stockAccountName", group.getStockAccountName(),
                "cashBalance", group.getCashBalance(),
                "status", group.getStatus().name(),
                "createdAt", group.getCreatedAt()
        );
    }

    @SuppressWarnings("unchecked")
    private void validateFinanceResponse(Map<String, Object> response) {
        Object headerObj = response.get("Header");
        if (headerObj instanceof Map<?, ?> header) {
            Object responseCode = header.get("responseCode");
            if ("H0000".equals(responseCode)) {
                return;
            }
            Object responseMessage = header.get("responseMessage");
            throw new IllegalStateException(responseMessage == null ? "금융망 처리에 실패했습니다." : responseMessage.toString());
        }
        throw new IllegalStateException("금융망 응답 형식을 해석하지 못했습니다.");
    }
}
