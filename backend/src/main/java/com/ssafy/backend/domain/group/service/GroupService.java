package com.ssafy.backend.domain.group.service;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.entity.enums.AccountType;
import com.ssafy.backend.domain.account.repository.AccountRepository;
import com.ssafy.backend.domain.account.service.DemandDepositService;
import com.ssafy.backend.domain.group.entity.*;
import com.ssafy.backend.domain.group.entity.enums.*;
import com.ssafy.backend.domain.group.repository.*;
import com.ssafy.backend.domain.member.entity.Member;
import com.ssafy.backend.domain.member.repository.MemberRepository;
import com.ssafy.backend.global.config.SsafyApiProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class GroupService {

    private final GroupRepository groupRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final GroupInvitationRepository invitationRepository;
    private final DissolutionVoteRepository voteRepository;
    private final DissolutionVoteRecordRepository voteRecordRepository;
    private final AccountRepository accountRepository;
    private final MemberRepository memberRepository;
    private final DemandDepositService depositService;
    private final SsafyApiProperties ssafyProps;
    private final SimpMessagingTemplate messagingTemplate;

    private static final int MAX_GROUPS_PER_LEADER = 5;

    // ============================================================
    // 모임 생성
    // ============================================================
    @Transactional
    public Group createGroup(String leaderUserKey, String groupName) {
        long activeCount = groupRepository.countByLeaderUserKeyAndStatusNot(leaderUserKey, GroupStatus.DISSOLVED);
        if (activeCount >= MAX_GROUPS_PER_LEADER) {
            throw new IllegalStateException("모임은 최대 " + MAX_GROUPS_PER_LEADER + "개까지 생성 가능합니다.");
        }

        // 싸피은행(999) 모임통장 자동 발급
        Map<String, Object> accountResponse = depositService.createAccount(leaderUserKey, ssafyProps.getAccountTypeUniqueNo());
        String accountNo = extractAccountNo(accountResponse);
        if (accountNo == null) {
            throw new IllegalStateException("모임통장 계좌 발급에 실패했습니다.");
        }

        Account account = accountRepository.findByAccountNo(accountNo)
                .orElseThrow(() -> new IllegalStateException("발급된 계좌를 찾을 수 없습니다: " + accountNo));

        account.setAccountType(AccountType.GROUP);
        accountRepository.save(account);

        Group group = Group.builder()
                .groupName(groupName)
                .account(account)
                .leaderUserKey(leaderUserKey)
                .status(GroupStatus.ACTIVE)
                .build();
        groupRepository.save(group);

        Member leader = memberRepository.findByUserKey(leaderUserKey)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));
        groupMemberRepository.save(GroupMember.builder()
                .group(group)
                .userKey(leaderUserKey)
                .userId(leader.getUserId())
                .build());

        log.info("모임 생성: groupId={}, leader={}, accountNo={}", group.getId(), leaderUserKey, accountNo);
        return group;
    }

    // ============================================================
    // 초대 (리더만 가능)
    // ============================================================
    @Transactional
    public GroupInvitation invite(String leaderUserKey, Long groupId, String inviteeUserId) {
        Group group = getActiveGroup(groupId);

        if (!group.getLeaderUserKey().equals(leaderUserKey)) {
            throw new IllegalStateException("리더만 초대할 수 있습니다.");
        }

        Member invitee = memberRepository.findByUserId(inviteeUserId)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 사용자입니다: " + inviteeUserId));

        if (groupMemberRepository.existsByGroupAndUserKey(group, invitee.getUserKey())) {
            throw new IllegalStateException("이미 모임의 멤버입니다.");
        }

        if (invitationRepository.existsByGroupAndInviteeUserIdAndStatus(group, inviteeUserId, InvitationStatus.PENDING)) {
            throw new IllegalStateException("이미 초대가 진행 중입니다.");
        }

        GroupInvitation invitation = GroupInvitation.builder()
                .group(group)
                .inviteeUserId(inviteeUserId)
                .status(InvitationStatus.PENDING)
                .build();
        invitationRepository.save(invitation);

        log.info("초대 발송: groupId={}, invitee={}", groupId, inviteeUserId);
        return invitation;
    }

    // ============================================================
    // 초대 수락
    // ============================================================
    @Transactional
    public GroupMember acceptInvitation(String userKey, Long invitationId) {
        GroupInvitation invitation = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new IllegalArgumentException("초대를 찾을 수 없습니다."));

        Member member = memberRepository.findByUserKey(userKey)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        if (!invitation.getInviteeUserId().equals(member.getUserId())) {
            throw new IllegalStateException("본인의 초대가 아닙니다.");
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

        log.info("초대 수락: groupId={}, member={}", invitation.getGroup().getId(), userKey);
        return groupMember;
    }

    // ============================================================
    // 초대 거절
    // ============================================================
    @Transactional
    public void rejectInvitation(String userKey, Long invitationId) {
        GroupInvitation invitation = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new IllegalArgumentException("초대를 찾을 수 없습니다."));

        Member member = memberRepository.findByUserKey(userKey)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        if (!invitation.getInviteeUserId().equals(member.getUserId())) {
            throw new IllegalStateException("본인의 초대가 아닙니다.");
        }
        if (invitation.getStatus() != InvitationStatus.PENDING) {
            throw new IllegalStateException("이미 처리된 초대입니다.");
        }

        invitation.setStatus(InvitationStatus.REJECTED);
        invitationRepository.save(invitation);
        log.info("초대 거절: groupId={}, member={}", invitation.getGroup().getId(), userKey);
    }

    // ============================================================
    // 내 계좌 조회 (개인 계좌 + 참여 중인 모임 계좌)
    // ============================================================
    @Transactional(readOnly = true)
    public Map<String, Object> getMyAccounts(String userKey) {
        Account personal = accountRepository
                .findByUserKeyAndAccountType(userKey, AccountType.PERSONAL)
                .orElse(null);

        List<Account> groupAccounts = groupMemberRepository.findByUserKey(userKey).stream()
                .map(GroupMember::getGroup)
                .filter(g -> g.getStatus() != GroupStatus.DISSOLVED)
                .map(Group::getAccount)
                .toList();

        return Map.of(
                "personal", personal != null ? personal : Map.of(),
                "groups", groupAccounts
        );
    }

    // ============================================================
    // 해지 투표 시작 (리더만 가능)
    // ============================================================
    @Transactional
    public DissolutionVote proposeDissolution(String leaderUserKey, Long groupId, int deadlineDays) {
        if (deadlineDays < 1 || deadlineDays > 7) {
            throw new IllegalArgumentException("투표 기간은 1일~7일 사이로 설정해야 합니다.");
        }

        Group group = getActiveGroup(groupId);

        if (!group.getLeaderUserKey().equals(leaderUserKey)) {
            throw new IllegalStateException("리더만 해지 투표를 시작할 수 있습니다.");
        }
        if (voteRepository.existsByGroupAndStatus(group, VoteStatus.IN_PROGRESS)) {
            throw new IllegalStateException("이미 진행 중인 해지 투표가 있습니다.");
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

        // WebSocket 브로드캐스트 — 투표 시작 알림
        messagingTemplate.convertAndSend(
                "/topic/group/" + groupId + "/vote",
                (Object) Map.of(
                        "event",        "VOTE_STARTED",
                        "voteId",       vote.getId(),
                        "groupId",      groupId,
                        "deadline",     vote.getDeadline().toString(),
                        "totalMembers", totalMembers,
                        "agreedCount",  0,
                        "status",       vote.getStatus().name()
                )
        );

        log.info("해지 투표 시작: groupId={}, deadline={}일", groupId, deadlineDays);
        return vote;
    }

    // ============================================================
    // 투표 (멤버) — 투표 후 WebSocket으로 실시간 현황 브로드캐스트
    // ============================================================
    @Transactional
    public void vote(String userKey, Long voteId, boolean agreed) {
        DissolutionVote vote = voteRepository.findById(voteId)
                .orElseThrow(() -> new IllegalArgumentException("투표를 찾을 수 없습니다."));

        if (vote.getStatus() != VoteStatus.IN_PROGRESS) {
            throw new IllegalStateException("진행 중인 투표가 아닙니다.");
        }
        if (vote.getDeadline().isBefore(LocalDateTime.now())) {
            rejectVote(vote, "투표 기간이 만료되었습니다.");
            return;
        }

        Group group = vote.getGroup();
        if (!groupMemberRepository.existsByGroupAndUserKey(group, userKey)) {
            throw new IllegalStateException("모임 멤버가 아닙니다.");
        }
        if (voteRecordRepository.existsByVoteAndUserKey(vote, userKey)) {
            throw new IllegalStateException("이미 투표하셨습니다.");
        }

        voteRecordRepository.save(DissolutionVoteRecord.builder()
                .vote(vote)
                .userKey(userKey)
                .agreed(agreed)
                .build());

        if (!agreed) {
            rejectVote(vote, "반대표 발생으로 투표가 무효 처리되었습니다.");
            return;
        }

        long totalMembers = groupMemberRepository.countByGroup(group);
        long agreedCount  = voteRecordRepository.countByVoteAndAgreed(vote, true);

        if (agreedCount == totalMembers) {
            approveVote(vote, group);
        } else {
            // 아직 진행 중 — 현황만 브로드캐스트
            messagingTemplate.convertAndSend(
                    "/topic/group/" + group.getId() + "/vote",
                    (Object) Map.of(
                            "event",        "VOTE_UPDATED",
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
    // 투표 무효 처리
    // ============================================================
    private void rejectVote(DissolutionVote vote, String reason) {
        vote.setStatus(VoteStatus.REJECTED);
        vote.setCompletedAt(LocalDateTime.now());
        voteRepository.save(vote);

        vote.getGroup().setStatus(GroupStatus.ACTIVE);
        groupRepository.save(vote.getGroup());

        // WebSocket 브로드캐스트 — 투표 무효
        messagingTemplate.convertAndSend(
                "/topic/group/" + vote.getGroup().getId() + "/vote",
                (Object) Map.of(
                        "event",   "VOTE_REJECTED",
                        "voteId",  vote.getId(),
                        "groupId", vote.getGroup().getId(),
                        "reason",  reason,
                        "status",  vote.getStatus().name()
                )
        );

        log.info("해지 투표 무효: groupId={}, reason={}", vote.getGroup().getId(), reason);
    }

    // ============================================================
    // 투표 승인 → 잔액 1/N 분배 → 모임 해지
    // ============================================================
    @Transactional
    protected void approveVote(DissolutionVote vote, Group group) {
        vote.setStatus(VoteStatus.APPROVED);
        vote.setCompletedAt(LocalDateTime.now());
        voteRepository.save(vote);

        Account groupAccount = group.getAccount();
        Map<String, Object> balanceRes = depositService.getBalance(group.getLeaderUserKey(), groupAccount.getAccountNo());
        long balance = extractBalance(balanceRes);

        if (balance > 0) {
            List<GroupMember> members = groupMemberRepository.findByGroup(group);
            long perMember = balance / members.size();

            for (GroupMember member : members) {
                Account personalAccount = accountRepository
                        .findByUserKeyAndAccountType(member.getUserKey(), AccountType.PERSONAL)
                        .orElseThrow(() -> new IllegalStateException("개인 계좌 없음: " + member.getUserKey()));

                depositService.transfer(
                        group.getLeaderUserKey(),
                        personalAccount.getAccountNo(),
                        groupAccount.getAccountNo(),
                        String.valueOf(perMember),
                        "모임 해지 정산",
                        "모임 해지 정산"
                );

                log.info("정산 이체: {} → {} ({} 원)", groupAccount.getAccountNo(),
                        personalAccount.getAccountNo(), perMember);
            }
        }

        group.setStatus(GroupStatus.DISSOLVED);
        groupRepository.save(group);

        // WebSocket 브로드캐스트 — 만장일치 가결, 모임 해지
        messagingTemplate.convertAndSend(
                "/topic/group/" + group.getId() + "/vote",
                (Object) Map.of(
                        "event",   "VOTE_APPROVED",
                        "voteId",  vote.getId(),
                        "groupId", group.getId(),
                        "status",  vote.getStatus().name(),
                        "message", "만장일치로 모임이 해지되었습니다. 잔액이 정산되었습니다."
                )
        );

        log.info("모임 해지 완료: groupId={}", group.getId());
    }

    // ============================================================
    // 내 초대 목록 조회
    // ============================================================
    @Transactional(readOnly = true)
    public List<GroupInvitation> getMyPendingInvitations(String userId) {
        return invitationRepository.findByInviteeUserIdAndStatus(userId, InvitationStatus.PENDING);
    }

    // ============================================================
    // 내 모임 목록
    // ============================================================
    @Transactional(readOnly = true)
    public List<Group> getMyGroups(String userKey) {
        return groupMemberRepository.findByUserKey(userKey).stream()
                .map(GroupMember::getGroup)
                .filter(g -> g.getStatus() != GroupStatus.DISSOLVED)
                .toList();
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
    private String extractAccountNo(Map<String, Object> response) {
        try {
            Object rec = response.get("REC");
            if (rec instanceof Map) {
                Object accountNo = ((Map<String, Object>) rec).get("accountNo");
                if (accountNo != null) return accountNo.toString();
            }
        } catch (Exception e) {
            log.warn("계좌번호 파싱 실패: {}", e.getMessage());
        }
        return null;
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
