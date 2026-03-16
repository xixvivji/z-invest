package com.ssafy.backend.domain.group.service;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.repository.AccountRepository;
import com.ssafy.backend.domain.account.service.DemandDepositService;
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
import com.ssafy.backend.domain.member.entity.Member;
import com.ssafy.backend.domain.member.repository.MemberRepository;
import java.time.LocalDateTime;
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

    private final GroupRepository groupRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final GroupInvitationRepository invitationRepository;
    private final DissolutionVoteRepository voteRepository;
    private final DissolutionVoteRecordRepository voteRecordRepository;
    private final AccountRepository accountRepository;
    private final MemberRepository memberRepository;
    private final DemandDepositService depositService;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public Group createGroup(String leaderUserKey, String groupName) {
        long activeCount = groupRepository.countByLeaderUserKeyAndStatusNot(leaderUserKey, GroupStatus.DISSOLVED);
        if (activeCount >= MAX_GROUPS_PER_LEADER) {
            throw new IllegalStateException("리더는 최대 " + MAX_GROUPS_PER_LEADER + "개의 그룹만 생성할 수 있습니다.");
        }

        Group group = groupRepository.save(
                Group.builder()
                        .groupName(groupName)
                        .leaderUserKey(leaderUserKey)
                        .stockAccountNumber(generateStockAccountNumber())
                        .stockAccountName(groupName + " 주식계좌")
                        .cashBalance(0L)
                        .status(GroupStatus.ACTIVE)
                        .build()
        );

        Member leader = memberRepository.findByUserKey(leaderUserKey)
                .orElseThrow(() -> new IllegalArgumentException("리더 회원 정보를 찾을 수 없습니다."));

        groupMemberRepository.save(
                GroupMember.builder()
                        .group(group)
                        .userKey(leaderUserKey)
                        .userId(leader.getUserId())
                        .build()
        );

        log.info("그룹 생성: groupId={}, leader={}, stockAccountNumber={}", group.getId(), leaderUserKey, group.getStockAccountNumber());
        return group;
    }

    @Transactional
    public Map<String, Object> fundGroupCash(String userKey, Long groupId, long amount) {
        Group group = getActiveGroup(groupId);
        if (amount <= 0L) {
            throw new IllegalArgumentException("충전 금액은 0원보다 커야 합니다.");
        }
        if (!groupMemberRepository.existsByGroupAndUserKey(group, userKey)) {
            throw new IllegalStateException("그룹 멤버만 그룹 예수금을 충전할 수 있습니다.");
        }

        Account personalAccount = accountRepository.findByUserKeyAndAccountType(userKey, com.ssafy.backend.domain.account.entity.enums.AccountType.PERSONAL)
                .orElseThrow(() -> new IllegalStateException("개인 현금 계좌가 없습니다."));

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
            throw new IllegalStateException("그룹 초대는 리더만 할 수 있습니다.");
        }

        Member invitee = memberRepository.findByUserId(inviteeUserId)
                .orElseThrow(() -> new IllegalArgumentException("초대 대상 회원을 찾을 수 없습니다: " + inviteeUserId));

        if (groupMemberRepository.existsByGroupAndUserKey(group, invitee.getUserKey())) {
            throw new IllegalStateException("이미 그룹에 참여 중인 사용자입니다.");
        }

        if (invitationRepository.existsByGroupAndInviteeUserIdAndStatus(group, inviteeUserId, InvitationStatus.PENDING)) {
            throw new IllegalStateException("이미 대기 중인 초대가 있습니다.");
        }

        GroupInvitation invitation = GroupInvitation.builder()
                .group(group)
                .inviteeUserId(inviteeUserId)
                .status(InvitationStatus.PENDING)
                .build();
        invitationRepository.save(invitation);

        log.info("그룹 초대 발송: groupId={}, invitee={}", groupId, inviteeUserId);
        return invitation;
    }

    @Transactional
    public GroupMember acceptInvitation(String userKey, Long invitationId) {
        GroupInvitation invitation = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new IllegalArgumentException("초대 정보를 찾을 수 없습니다."));

        Member member = memberRepository.findByUserKey(userKey)
                .orElseThrow(() -> new IllegalArgumentException("회원 정보를 찾을 수 없습니다."));

        if (!invitation.getInviteeUserId().equals(member.getUserId())) {
            throw new IllegalStateException("본인에게 온 초대만 수락할 수 있습니다.");
        }
        if (invitation.getStatus() != InvitationStatus.PENDING) {
            throw new IllegalStateException("이미 처리된 초대입니다.");
        }

        invitation.setStatus(InvitationStatus.ACCEPTED);
        invitationRepository.save(invitation);

        GroupMember groupMember = GroupMember.builder()
                .group(invitation.getGroup())
                .userKey(userKey)
                .userId(member.getUserId())
                .build();
        groupMemberRepository.save(groupMember);

        log.info("그룹 초대 수락: groupId={}, member={}", invitation.getGroup().getId(), userKey);
        return groupMember;
    }

    @Transactional
    public void rejectInvitation(String userKey, Long invitationId) {
        GroupInvitation invitation = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new IllegalArgumentException("초대 정보를 찾을 수 없습니다."));

        Member member = memberRepository.findByUserKey(userKey)
                .orElseThrow(() -> new IllegalArgumentException("회원 정보를 찾을 수 없습니다."));

        if (!invitation.getInviteeUserId().equals(member.getUserId())) {
            throw new IllegalStateException("본인에게 온 초대만 거절할 수 있습니다.");
        }
        if (invitation.getStatus() != InvitationStatus.PENDING) {
            throw new IllegalStateException("이미 처리된 초대입니다.");
        }

        invitation.setStatus(InvitationStatus.REJECTED);
        invitationRepository.save(invitation);
        log.info("그룹 초대 거절: groupId={}, member={}", invitation.getGroup().getId(), userKey);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getMyAccounts(String userKey) {
        Account personal = accountRepository
                .findByUserKeyAndAccountType(userKey, com.ssafy.backend.domain.account.entity.enums.AccountType.PERSONAL)
                .orElse(null);

        List<Map<String, Object>> groupAccounts = groupMemberRepository.findByUserKey(userKey).stream()
                .map(GroupMember::getGroup)
                .filter(group -> group.getStatus() != GroupStatus.DISSOLVED)
                .map(group -> Map.<String, Object>of(
                        "groupId", group.getId(),
                        "groupName", group.getGroupName(),
                        "stockAccountNumber", group.getStockAccountNumber(),
                        "stockAccountName", group.getStockAccountName(),
                        "cashBalance", group.getCashBalance()
                ))
                .toList();

        return Map.of(
                "personal", personal != null ? personal : Map.of(),
                "groups", groupAccounts
        );
    }

    @Transactional
    public DissolutionVote proposeDissolution(String leaderUserKey, Long groupId, int deadlineDays) {
        if (deadlineDays < 1 || deadlineDays > 7) {
            throw new IllegalArgumentException("투표 마감일은 1일 이상 7일 이하여야 합니다.");
        }

        Group group = getActiveGroup(groupId);

        if (!group.getLeaderUserKey().equals(leaderUserKey)) {
            throw new IllegalStateException("그룹 해산 투표는 리더만 시작할 수 있습니다.");
        }
        if (voteRepository.existsByGroupAndStatus(group, VoteStatus.IN_PROGRESS)) {
            throw new IllegalStateException("이미 진행 중인 해산 투표가 있습니다.");
        }

        DissolutionVote vote = DissolutionVote.builder()
                .group(group)
                .status(VoteStatus.IN_PROGRESS)
                .deadline(LocalDateTime.now().plusDays(deadlineDays))
                .build();
        voteRepository.save(vote);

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

        log.info("그룹 해산 투표 시작: groupId={}, deadlineDays={}", groupId, deadlineDays);
        return vote;
    }

    @Transactional
    public void vote(String userKey, Long voteId, boolean agreed) {
        DissolutionVote vote = voteRepository.findById(voteId)
                .orElseThrow(() -> new IllegalArgumentException("해산 투표를 찾을 수 없습니다."));

        if (vote.getStatus() != VoteStatus.IN_PROGRESS) {
            throw new IllegalStateException("진행 중인 투표에만 참여할 수 있습니다.");
        }
        if (vote.getDeadline().isBefore(LocalDateTime.now())) {
            rejectVote(vote, "투표 기간이 만료되었습니다.");
            return;
        }

        Group group = vote.getGroup();
        if (!groupMemberRepository.existsByGroupAndUserKey(group, userKey)) {
            throw new IllegalStateException("그룹 멤버만 투표할 수 있습니다.");
        }
        if (voteRecordRepository.existsByVoteAndUserKey(vote, userKey)) {
            throw new IllegalStateException("이미 투표를 완료했습니다.");
        }

        voteRecordRepository.save(
                DissolutionVoteRecord.builder()
                        .vote(vote)
                        .userKey(userKey)
                        .agreed(agreed)
                        .build()
        );

        if (!agreed) {
            rejectVote(vote, "반대 투표가 발생하여 해산 투표가 종료되었습니다.");
            return;
        }

        long totalMembers = groupMemberRepository.countByGroup(group);
        long agreedCount = voteRecordRepository.countByVoteAndAgreed(vote, true);

        if (agreedCount == totalMembers) {
            approveVote(vote, group);
        } else {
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
    }

    private void rejectVote(DissolutionVote vote, String reason) {
        vote.setStatus(VoteStatus.REJECTED);
        vote.setCompletedAt(LocalDateTime.now());
        voteRepository.save(vote);

        vote.getGroup().setStatus(GroupStatus.ACTIVE);
        groupRepository.save(vote.getGroup());

        messagingTemplate.convertAndSend(
                "/topic/group/" + vote.getGroup().getId() + "/vote",
                Map.of(
                        "event", "VOTE_REJECTED",
                        "voteId", vote.getId(),
                        "groupId", vote.getGroup().getId(),
                        "reason", reason,
                        "status", vote.getStatus().name()
                )
        );

        log.info("그룹 해산 투표 무효: groupId={}, reason={}", vote.getGroup().getId(), reason);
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
                Account personalAccount = accountRepository
                        .findByUserKeyAndAccountType(member.getUserKey(), com.ssafy.backend.domain.account.entity.enums.AccountType.PERSONAL)
                        .orElseThrow(() -> new IllegalStateException("개인 계좌를 찾을 수 없습니다: " + member.getUserKey()));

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
                        "message", "그룹 해산이 완료되었습니다."
                )
        );

        log.info("그룹 해산 완료: groupId={}", group.getId());
    }

    @Transactional(readOnly = true)
    public List<GroupInvitation> getMyPendingInvitations(String userId) {
        return invitationRepository.findByInviteeUserIdAndStatus(userId, InvitationStatus.PENDING);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getMyGroups(String userKey) {
        return groupMemberRepository.findByUserKey(userKey).stream()
                .map(GroupMember::getGroup)
                .filter(group -> group.getStatus() != GroupStatus.DISSOLVED)
                .map(this::toGroupSummary)
                .toList();
    }

    private Group getActiveGroup(Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("그룹을 찾을 수 없습니다: " + groupId));
        if (group.getStatus() == GroupStatus.DISSOLVED) {
            throw new IllegalStateException("이미 해산된 그룹입니다.");
        }
        return group;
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
        try {
            Object headerObj = response.get("Header");
            if (headerObj instanceof Map<?, ?> header) {
                Object responseCode = header.get("responseCode");
                if ("H0000".equals(responseCode)) {
                    return;
                }
                Object responseMessage = header.get("responseMessage");
                throw new IllegalStateException(responseMessage == null ? "금융망 처리에 실패했습니다." : responseMessage.toString());
            }
        } catch (Exception e) {
            if (e instanceof IllegalStateException illegalStateException) {
                throw illegalStateException;
            }
            log.warn("금융망 응답 검증 실패: {}", e.getMessage());
        }
        throw new IllegalStateException("금융망 응답이 올바르지 않습니다.");
    }
}
