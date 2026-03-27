package com.ssafy.backend.domain.group.service;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.entity.enums.AccountType;
import com.ssafy.backend.domain.account.repository.AccountRepository;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.account.service.DemandDepositService;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.group.dto.GroupCreateRequest;
import com.ssafy.backend.domain.group.dto.GroupCreateResponse;
import com.ssafy.backend.domain.group.dto.GroupDissolutionVoteDetailResponse;
import com.ssafy.backend.domain.group.dto.GroupHomeMemberResponse;
import com.ssafy.backend.domain.group.dto.GroupHomeProposalResponse;
import com.ssafy.backend.domain.group.dto.GroupHomeResponse;
import com.ssafy.backend.domain.group.dto.GroupHoldingSummaryResponse;
import com.ssafy.backend.domain.group.dto.GroupImagePresignRequest;
import com.ssafy.backend.domain.group.dto.GroupImagePresignResponse;
import com.ssafy.backend.domain.group.dto.GroupInvitationResponse;
import com.ssafy.backend.domain.group.dto.GroupInviteCandidateResponse;
import com.ssafy.backend.domain.group.dto.GroupSentInvitationResponse;
import com.ssafy.backend.domain.group.dto.GroupVoteMemberStatusResponse;
import com.ssafy.backend.domain.group.entity.DissolutionVote;
import com.ssafy.backend.domain.group.entity.DissolutionVoteRecord;
import com.ssafy.backend.domain.group.entity.Group;
import com.ssafy.backend.domain.group.entity.GroupInvitation;
import com.ssafy.backend.domain.group.entity.GroupMember;
import com.ssafy.backend.domain.group.entity.InvestVote;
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
import com.ssafy.backend.domain.notification.service.PushNotificationService;
import com.ssafy.backend.domain.profile.entity.UserFollow;
import com.ssafy.backend.domain.profile.repository.UserFollowRepository;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.entity.StockDailyCandle;
import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.entity.StockMinuteCandle;
import com.ssafy.backend.domain.stock.repository.StockDailyCandleRepository;
import com.ssafy.backend.domain.stock.repository.StockMinuteCandleRepository;
import com.ssafy.backend.domain.stock.repository.StockRepository;
import com.ssafy.backend.domain.stock.service.StockMarketDataService;
import com.ssafy.backend.global.s3.S3Uploader;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
@Slf4j
public class GroupService {

    private static final int MAX_GROUPS_PER_LEADER = 5;
    private static final int MAX_GROUP_MEMBER_COUNT = 6;
    private static final String GROUP_IMAGE_PREFIX = "group-images/";
    private static final long GROUP_IMAGE_PRESIGNED_PUT_EXPIRE_SECONDS = 900L;
    private static final long GROUP_IMAGE_PRESIGNED_GET_EXPIRE_SECONDS = 86400L;

    private final GroupRepository groupRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final GroupInvitationRepository invitationRepository;
    private final DissolutionVoteRepository voteRepository;
    private final DissolutionVoteRecordRepository voteRecordRepository;
    private final InvestVoteRepository investVoteRepository;
    private final InvestVoteRecordRepository investVoteRecordRepository;
    private final AccountRepository accountRepository;
    private final AppUserRepository appUserRepository;
    private final MemberRepository memberRepository;
    private final UserFollowRepository userFollowRepository;
    private final DemandDepositService depositService;
    private final AppUserResolver appUserResolver;
    private final S3Uploader s3Uploader;
    private final SimpMessagingTemplate messagingTemplate;
    private final PushNotificationService pushNotificationService;
    private final StockRepository stockRepository;
    private final StockMarketDataService stockMarketDataService;
    private final StockMinuteCandleRepository stockMinuteCandleRepository;
    private final StockDailyCandleRepository stockDailyCandleRepository;

    @Transactional
    public GroupCreateResponse createGroup(GroupCreateRequest request) {
        String leaderUserKey = request.leaderUserKey();
        long activeCount = groupRepository.countByLeaderUserKeyAndStatusNot(leaderUserKey, GroupStatus.DISSOLVED);
        if (activeCount >= MAX_GROUPS_PER_LEADER) {
            throw new IllegalStateException("리더는 최대 " + MAX_GROUPS_PER_LEADER + "개의 활성 그룹만 만들 수 있습니다.");
        }

        Member leader = memberRepository.findByUserKey(leaderUserKey)
                .orElseThrow(() -> new IllegalArgumentException("Leader member was not found."));

        validateCreateRequest(request, leader);

        Group group = groupRepository.save(
                Group.builder()
                        .groupName(request.groupName().trim())
                        .leaderUserKey(leaderUserKey)
                        .stockAccountNumber(generateStockAccountNumber())
                        .stockAccountName(request.groupName().trim() + " group stock account")
                        .groupImageKey(request.imageKey())
                        .category(request.category())
                        .targetAmount(request.targetAmount())
                        .memberContribution(request.memberContribution())
                        .endDate(request.endDate())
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

        createInitialInvitations(group, leader, request.inviteeUserIds());

        log.info("Group created: groupId={}, leaderUserKey={}", group.getId(), leaderUserKey);
        return toGroupCreateResponse(group);
    }

    public GroupImagePresignResponse generateGroupImagePresignedUrl(String userId, GroupImagePresignRequest request) {
        AppUser appUser = appUserResolver.resolve(userId);
        String ext = extractImageExtension(request.contentType());
        String s3Key = GROUP_IMAGE_PREFIX + appUser.getId() + "/" + UUID.randomUUID() + ext;
        String presignedPutUrl = s3Uploader.generatePresignedPutUrl(
                s3Key,
                request.contentType(),
                GROUP_IMAGE_PRESIGNED_PUT_EXPIRE_SECONDS
        );
        return new GroupImagePresignResponse(presignedPutUrl, s3Key);
    }

    @Transactional
    public Map<String, Object> updateGroupImage(String leaderUserKey, Long groupId, String imageKey) {
        Group group = getActiveGroup(groupId);
        if (!group.getLeaderUserKey().equals(leaderUserKey)) {
            throw new IllegalStateException("Only the group leader can update the group image.");
        }

        s3Uploader.validateObjectExists(imageKey);
        group.setGroupImageKey(imageKey);
        groupRepository.save(group);

        return Map.of(
                "groupId", group.getId(),
                "groupImageKey", group.getGroupImageKey(),
                "groupImageUrl", buildGroupImageUrl(group)
        );
    }

    @Transactional(readOnly = true)
    public List<GroupInviteCandidateResponse> getInviteCandidates(String userId, String query) {
        AppUser appUser = appUserResolver.resolve(userId);
        String normalizedQuery = query == null ? "" : query.trim().toLowerCase();

        if (!StringUtils.hasText(normalizedQuery)) {
            return userFollowRepository.findAllByFollower(appUser).stream()
                    .map(UserFollow::getFollowee)
                    .distinct()
                    .map(followee -> memberRepository.findByAppUser(followee)
                            .map(member -> toInviteCandidateResponse(followee, member))
                            .orElse(null))
                    .filter(Objects::nonNull)
                    .toList();
        }

        return appUserRepository
                .findTop20ByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrderByIdDesc(
                        normalizedQuery,
                        normalizedQuery
                )
                .stream()
                .filter(candidateUser -> !candidateUser.getId().equals(appUser.getId()))
                .map(candidateUser -> memberRepository.findByAppUser(candidateUser)
                        .map(member -> toInviteCandidateResponse(candidateUser, member))
                        .orElse(null))
                .filter(Objects::nonNull)
                .filter(candidate -> matchesInviteCandidate(candidate, normalizedQuery))
                .toList();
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
                .map(member -> toGroupHomeMemberResponse(group, member))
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
                            .orderType(vote.getOrderType())
                            .limitPrice(vote.getLimitPrice())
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

        List<GroupHoldingSummaryResponse> holdings = buildGroupHoldings(group);
        long totalStockPurchaseAmount = holdings.stream()
                .mapToLong(GroupHoldingSummaryResponse::purchaseAmount)
                .sum();
        long totalStockEvaluationAmount = holdings.stream()
                .mapToLong(GroupHoldingSummaryResponse::evaluationAmount)
                .sum();
        long totalAssetAmount = totalStockEvaluationAmount + group.getCashBalance();

        return GroupHomeResponse.builder()
                .groupId(group.getId())
                .groupName(group.getGroupName())
                .leaderUserKey(group.getLeaderUserKey())
                .stockAccountNumber(group.getStockAccountNumber())
                .stockAccountName(group.getStockAccountName())
                .groupImageUrl(buildGroupImageUrl(group))
                .category(group.getCategory())
                .targetAmount(group.getTargetAmount())
                .memberContribution(group.getMemberContribution())
                .endDate(group.getEndDate())
                .cashBalance(group.getCashBalance())
                .totalStockPurchaseAmount(totalStockPurchaseAmount)
                .totalStockEvaluationAmount(totalStockEvaluationAmount)
                .totalAssetAmount(totalAssetAmount)
                .memberCount(totalMembers)
                .leader(group.getLeaderUserKey().equals(userKey))
                .status(group.getStatus().name())
                .createdAt(group.getCreatedAt())
                .members(memberResponses)
                .recentProposals(recentProposals)
                .holdings(holdings)
                .hasVoteHistory(investVoteRepository.existsByGroup(group))
                .build();
    }

    private List<GroupHoldingSummaryResponse> buildGroupHoldings(Group group) {
        Map<String, GroupHoldingAccumulator> grouped = new LinkedHashMap<>();

        investVoteRepository.findByGroupAndStatus(group, VoteStatus.EXECUTED).forEach(vote -> {
            Stock stock = stockRepository.findByCodeAndMarketAndActiveTrue(vote.getStockCode(), MarketType.KOSPI).orElse(null);
            if (stock == null) {
                return;
            }

            long executionPrice = resolveExecutionPrice(vote, stock);
            if (executionPrice <= 0L) {
                return;
            }

            long quantity = resolveExecutionQuantity(vote, executionPrice);
            if (quantity <= 0L) {
                return;
            }

            GroupHoldingAccumulator accumulator = grouped.computeIfAbsent(
                    stock.getCode(),
                    ignored -> new GroupHoldingAccumulator(stock)
            );
            accumulator.quantity += quantity;
            accumulator.purchaseAmount += vote.getAmount();
            accumulator.executionCount += 1;
        });

        Map<String, StockPriceResponse> currentPrices = stockMarketDataService.getCurrentPrices(
                grouped.values().stream()
                        .map(accumulator -> accumulator.stock)
                        .toList()
        );

        return grouped.values().stream()
                .map(accumulator -> toHoldingSummary(accumulator, currentPrices))
                .filter(Objects::nonNull)
                .sorted(Comparator.comparingLong(GroupHoldingSummaryResponse::evaluationAmount).reversed())
                .toList();
    }

    private GroupHoldingSummaryResponse toHoldingSummary(
            GroupHoldingAccumulator accumulator,
            Map<String, StockPriceResponse> currentPrices
    ) {
        StockPriceResponse currentPrice = currentPrices.getOrDefault(
                accumulator.stock.getCode(),
                stockMarketDataService.getCurrentPrice(accumulator.stock)
        );
        if (currentPrice == null || currentPrice.getCurrentPrice() <= 0L || accumulator.quantity <= 0L) {
            return null;
        }

        long evaluationAmount = currentPrice.getCurrentPrice() * accumulator.quantity;
        long purchaseAmount = accumulator.purchaseAmount;
        long averagePrice = accumulator.quantity == 0L ? 0L : purchaseAmount / accumulator.quantity;
        long profitLoss = evaluationAmount - purchaseAmount;
        double profitRate = purchaseAmount == 0L ? 0.0 : (profitLoss * 100.0) / purchaseAmount;

        return GroupHoldingSummaryResponse.builder()
                .stockCode(accumulator.stock.getCode())
                .stockName(accumulator.stock.getName())
                .quantity(accumulator.quantity)
                .averagePrice(averagePrice)
                .currentPrice(currentPrice.getCurrentPrice())
                .evaluationAmount(evaluationAmount)
                .purchaseAmount(purchaseAmount)
                .profitLoss(profitLoss)
                .profitRate(profitRate)
                .changePrice(currentPrice.getChangePrice())
                .changeRate(currentPrice.getChangeRate())
                .changeDirection(currentPrice.getChangeDirection())
                .executionCount(accumulator.executionCount)
                .build();
    }

    private long resolveExecutionQuantity(InvestVote vote, long executionPrice) {
        if (vote.getExecutionQuantity() != null && vote.getExecutionQuantity() > 0L) {
            return vote.getExecutionQuantity();
        }
        if (executionPrice <= 0L || vote.getAmount() == null || vote.getAmount() <= 0L) {
            return 0L;
        }
        return vote.getAmount() / executionPrice;
    }

    private long resolveExecutionPrice(InvestVote vote, Stock stock) {
        if (vote.getExecutionPrice() != null && vote.getExecutionPrice() > 0L) {
            return vote.getExecutionPrice();
        }

        LocalDateTime completedAt = vote.getCompletedAt();
        if (completedAt != null) {
            LocalDateTime from = completedAt.minusMinutes(10);
            LocalDateTime to = completedAt.plusMinutes(10);
            List<StockMinuteCandle> minuteCandles = stockMinuteCandleRepository.findByStockAndCandleTimeBetween(stock, from, to);
            if (!minuteCandles.isEmpty()) {
                return minuteCandles.stream()
                        .min(Comparator.comparingLong(candle ->
                                Math.abs(Duration.between(candle.getCandleTime(), completedAt).toMinutes())))
                        .map(StockMinuteCandle::getClosePrice)
                        .orElse(0L);
            }

            List<StockDailyCandle> dailyCandles = stockDailyCandleRepository.findByStockAndTradeDateBetween(
                    stock,
                    completedAt.toLocalDate().minusDays(3),
                    completedAt.toLocalDate().plusDays(3)
            );
            if (!dailyCandles.isEmpty()) {
                return dailyCandles.stream()
                        .min(Comparator.comparing(candle ->
                                Math.abs(ChronoUnit.DAYS.between(candle.getTradeDate(), completedAt.toLocalDate()))))
                        .map(StockDailyCandle::getClosePrice)
                        .orElse(0L);
            }
        }

        return 0L;
    }

    private static final class GroupHoldingAccumulator {
        private final Stock stock;
        private long quantity;
        private long purchaseAmount;
        private int executionCount;

        private GroupHoldingAccumulator(Stock stock) {
            this.stock = stock;
        }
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
                .orElseThrow(() -> new IllegalStateException("Personal account was not found."));

        Map<String, Object> response = depositService.withdraw(
                userKey,
                personalAccount.getAccountNo(),
                String.valueOf(amount),
                "Group funding"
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
                .orElseThrow(() -> new IllegalArgumentException("Invitee member was not found: " + inviteeUserId));

        if (investVoteRepository.existsByGroup(group)) {
            throw new IllegalStateException("투자 투표가 진행된 모임에는 새로운 멤버를 초대할 수 없습니다.");
        }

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

        sendUserNotification(
                invitee.getUserKey(),
                "GROUP_INVITATION_RECEIVED",
                "모임 초대가 도착했습니다",
                group.getGroupName() + " 모임에 초대되었습니다."
        );
        pushNotificationService.sendGroupNotificationToUserKey(
                invitee.getUserKey(),
                "모임 초대가 도착했습니다",
                group.getGroupName() + " 모임에 초대되었습니다.",
                "/group-account/list"
        );

        return invitation;
    }

    @Transactional(readOnly = true)
    public List<GroupInvitationResponse> getMyPendingInvitations(String userId) {
        return invitationRepository.findByInviteeUserIdAndStatus(userId, InvitationStatus.PENDING).stream()
                .map(this::toGroupInvitationResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<GroupSentInvitationResponse> getPendingSentInvitations(String leaderUserKey, Long groupId) {
        Group group = getActiveGroup(groupId);
        if (!group.getLeaderUserKey().equals(leaderUserKey)) {
            throw new IllegalStateException("Only the group leader can view sent invitations.");
        }

        return invitationRepository.findByGroupAndStatusOrderByCreatedAtDesc(group, InvitationStatus.PENDING).stream()
                .map(this::toGroupSentInvitationResponse)
                .toList();
    }

    @Transactional
    public void acceptInvitation(String userKey, Long invitationId) {
        GroupInvitation invitation = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new IllegalArgumentException("Invitation was not found."));
        Member member = memberRepository.findByUserKey(userKey)
                .orElseThrow(() -> new IllegalArgumentException("Member was not found."));

        if (!invitation.getInviteeUserId().equals(member.getUserId())) {
            throw new IllegalStateException("자신에게 온 초대만 수락할 수 있습니다.");
        }
        if (invitation.getStatus() != InvitationStatus.PENDING) {
            throw new IllegalStateException("이미 처리된 초대입니다.");
        }

        if (groupMemberRepository.countByGroup(invitation.getGroup()) >= MAX_GROUP_MEMBER_COUNT) {
            throw new IllegalStateException("그룹 멤버 수가 최대 " + MAX_GROUP_MEMBER_COUNT + "명에 도달했습니다.");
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

        Long savedGroupId = invitation.getGroup().getId();
        messagingTemplate.convertAndSend(
                "/topic/group/" + savedGroupId + "/member",
                Map.of(
                        "event", "GROUP_MEMBER_JOINED",
                        "groupId", savedGroupId,
                        "userKey", userKey,
                        "userId", member.getUserId()
                )
        );

        sendUserNotification(
                invitation.getGroup().getLeaderUserKey(),
                "GROUP_INVITATION_ACCEPTED",
                "모임 초대가 수락되었습니다",
                member.getUserId() + " 님이 " + invitation.getGroup().getGroupName() + " 모임에 참여했습니다."
        );
        pushNotificationService.sendGroupNotificationToUserKey(
                invitation.getGroup().getLeaderUserKey(),
                "모임 초대가 수락되었습니다",
                member.getUserId() + " 님이 " + invitation.getGroup().getGroupName() + " 모임에 참여했습니다.",
                "/group-account?groupId=" + savedGroupId
        );
    }

    @Transactional
    public void rejectInvitation(String userKey, Long invitationId) {
        GroupInvitation invitation = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new IllegalArgumentException("Invitation was not found."));
        Member member = memberRepository.findByUserKey(userKey)
                .orElseThrow(() -> new IllegalArgumentException("Member was not found."));

        if (!invitation.getInviteeUserId().equals(member.getUserId())) {
            throw new IllegalStateException("자신에게 온 초대만 거절할 수 있습니다.");
        }
        if (invitation.getStatus() != InvitationStatus.PENDING) {
            throw new IllegalStateException("이미 처리된 초대입니다.");
        }

        invitation.setStatus(InvitationStatus.REJECTED);
        invitationRepository.save(invitation);

        sendUserNotification(
                invitation.getGroup().getLeaderUserKey(),
                "GROUP_INVITATION_REJECTED",
                "모임 초대가 거절되었습니다",
                member.getUserId() + " 님이 " + invitation.getGroup().getGroupName() + " 모임 초대를 거절했습니다."
        );
        pushNotificationService.sendGroupNotificationToUserKey(
                invitation.getGroup().getLeaderUserKey(),
                "모임 초대가 거절되었습니다",
                member.getUserId() + " 님이 " + invitation.getGroup().getGroupName() + " 모임 초대를 거절했습니다.",
                "/group-account?groupId=" + invitation.getGroup().getId()
        );
    }

    @Transactional
    public void cancelInvitation(String leaderUserKey, Long invitationId) {
        GroupInvitation invitation = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new IllegalArgumentException("Invitation was not found."));

        Group group = invitation.getGroup();
        if (!group.getLeaderUserKey().equals(leaderUserKey)) {
            throw new IllegalStateException("Only the group leader can cancel invitations.");
        }
        if (invitation.getStatus() != InvitationStatus.PENDING) {
            throw new IllegalStateException("Only pending invitations can be canceled.");
        }

        invitationRepository.delete(invitation);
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
        sendWsAfterCommit(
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

        notifyGroupMembers(
                group,
                "GROUP_DISSOLUTION_STARTED",
                "모임 해산 투표가 시작되었습니다",
                group.getGroupName() + " 모임의 해산 투표가 시작되었습니다."
        );
        pushNotificationService.sendGroupNotificationToUserKeys(
                groupMemberRepository.findByGroup(group).stream().map(GroupMember::getUserKey).toList(),
                "모임 해산 투표가 시작되었습니다",
                group.getGroupName() + " 모임의 해산 투표가 시작되었습니다.",
                "/group-account/dissolution-vote?groupId=" + group.getId()
        );

        return vote;
    }

    @Transactional
    public void vote(String userKey, Long voteId, boolean agreed) {
        DissolutionVote vote = voteRepository.findById(voteId)
                .orElseThrow(() -> new IllegalArgumentException("Vote was not found."));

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

        sendWsAfterCommit(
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

        notifyGroupMembers(
                group,
                "GROUP_DISSOLUTION_UPDATED",
                "\uBAA8\uC784 \uD574\uC0B0 \uD22C\uD45C\uAC00 \uC9C4\uD589 \uC911\uC785\uB2C8\uB2E4",
                group.getGroupName() + " \uBAA8\uC784 \uD574\uC0B0 \uD22C\uD45C \uD604\uD669\uC774 \uC5C5\uB370\uC774\uD2B8\uB418\uC5C8\uC2B5\uB2C8\uB2E4."
        );
        pushNotificationService.sendGroupNotificationToUserKeys(
                groupMemberRepository.findByGroup(group).stream().map(GroupMember::getUserKey).toList(),
                "\uBAA8\uC784 \uD574\uC0B0 \uD22C\uD45C\uAC00 \uC9C4\uD589 \uC911\uC785\uB2C8\uB2E4",
                group.getGroupName() + " \uBAA8\uC784 \uD574\uC0B0 \uD22C\uD45C \uD604\uD669\uC774 \uC5C5\uB370\uC774\uD2B8\uB418\uC5C8\uC2B5\uB2C8\uB2E4.",
                "/group-account/dissolution-vote?groupId=" + group.getId()
        );
    }

    @Transactional(readOnly = true)
    public GroupDissolutionVoteDetailResponse getLatestDissolutionVoteDetail(String userKey, Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("Group was not found: " + groupId));
        validateGroupMember(group, userKey);

        DissolutionVote vote = voteRepository.findTopByGroupOrderByCreatedAtDesc(group)
                .orElseThrow(() -> new IllegalArgumentException("Dissolution vote was not found."));

        List<GroupMember> members = groupMemberRepository.findByGroup(group);
        List<DissolutionVoteRecord> records = voteRecordRepository.findByVote(vote);

        Map<String, Boolean> voteMap = records.stream()
                .collect(Collectors.toMap(DissolutionVoteRecord::getUserKey, DissolutionVoteRecord::getAgreed));

        int totalMembers = members.size();
        int agreedCount = (int) records.stream().filter(DissolutionVoteRecord::getAgreed).count();
        int rejectedCount = (int) records.stream().filter(record -> !record.getAgreed()).count();
        int pendingCount = Math.max(totalMembers - agreedCount - rejectedCount, 0);

        List<GroupVoteMemberStatusResponse> memberStatuses = members.stream()
                .map(member -> GroupVoteMemberStatusResponse.builder()
                        .userKey(member.getUserKey())
                        .userId(member.getUserId())
                        .name(resolveMemberName(member))
                        .displayName(accountRepository.findByUserKeyAndAccountType(member.getUserKey(), AccountType.PERSONAL)
                                .map(Account::getAccountName)
                                .filter(StringUtils::hasText)
                                .orElse(null))
                        .role(group.getLeaderUserKey().equals(member.getUserKey()) ? "LEADER" : "MEMBER")
                        .voteStatus(resolveVoteStatus(voteMap, member.getUserKey()))
                        .build())
                .toList();

        return GroupDissolutionVoteDetailResponse.builder()
                .voteId(vote.getId())
                .groupId(group.getId())
                .groupName(group.getGroupName())
                .status(vote.getStatus().name())
                .deadline(vote.getDeadline())
                .totalMembers(totalMembers)
                .agreedCount(agreedCount)
                .rejectedCount(rejectedCount)
                .pendingCount(pendingCount)
                .createdAt(vote.getCreatedAt())
                .completedAt(vote.getCompletedAt())
                .members(memberStatuses)
                .build();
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
                        .orElseThrow(() -> new IllegalStateException("Personal account was not found."));

                depositService.deposit(
                        member.getUserKey(),
                        personalAccount.getAccountNo(),
                        String.valueOf(perMember),
                        "Group dissolution payout"
                );
            }
        }

        group.setCashBalance(0L);
        group.setStatus(GroupStatus.DISSOLVED);
        groupRepository.save(group);

        sendWsAfterCommit(
                "/topic/group/" + group.getId() + "/vote",
                Map.of(
                        "event", "VOTE_APPROVED",
                        "voteId", vote.getId(),
                        "groupId", group.getId(),
                        "status", vote.getStatus().name(),
                        "message", "그룹 해산이 확정되었습니다."
                )
        );

        notifyGroupMembers(
                group,
                "GROUP_DISSOLUTION_APPROVED",
                "\uBAA8\uC784 \uD574\uC0B0\uC774 \uD655\uC815\uB418\uC5C8\uC2B5\uB2C8\uB2E4",
                group.getGroupName() + " \uBAA8\uC784 \uD574\uC0B0\uC774 \uD655\uC815\uB418\uACE0 \uC794\uC561\uC774 \uBD84\uBC30\uB418\uC5C8\uC2B5\uB2C8\uB2E4."
        );
        pushNotificationService.sendGroupNotificationToUserKeys(
                groupMemberRepository.findByGroup(group).stream().map(GroupMember::getUserKey).toList(),
                "\uBAA8\uC784 \uD574\uC0B0\uC774 \uD655\uC815\uB418\uC5C8\uC2B5\uB2C8\uB2E4",
                group.getGroupName() + " \uBAA8\uC784 \uD574\uC0B0\uC774 \uD655\uC815\uB418\uACE0 \uC794\uC561\uC774 \uBD84\uBC30\uB418\uC5C8\uC2B5\uB2C8\uB2E4.",
                "/group-account?groupId=" + group.getId()
        );
    }

    private void rejectVote(DissolutionVote vote, String reason) {
        vote.setStatus(VoteStatus.REJECTED);
        vote.setCompletedAt(LocalDateTime.now());
        voteRepository.save(vote);

        Group group = vote.getGroup();
        group.setStatus(GroupStatus.ACTIVE);
        groupRepository.save(group);

        sendWsAfterCommit(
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
                .orElseThrow(() -> new IllegalArgumentException("Group was not found: " + groupId));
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
            throw new IllegalStateException("그룹 멤버 수가 최대 " + MAX_GROUP_MEMBER_COUNT + "명에 도달했습니다.");
        }
    }

    private void validateCreateRequest(GroupCreateRequest request, Member leader) {
        if (!StringUtils.hasText(request.groupName())) {
            throw new IllegalArgumentException("그룹 이름은 필수입니다.");
        }
        if (request.targetAmount() != null && request.targetAmount() < 100_000L) {
            throw new IllegalArgumentException("목표 금액은 최소 100,000원 이상이어야 합니다.");
        }
        if (request.memberContribution() != null && request.memberContribution() < 10_000L) {
            throw new IllegalArgumentException("멤버 기여금은 최소 10,000원 이상이어야 합니다.");
        }
        if (request.endDate() != null && request.endDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("종료일은 오늘 이후여야 합니다.");
        }
        if (StringUtils.hasText(request.imageKey())) {
            s3Uploader.validateObjectExists(request.imageKey());
        }

        Set<String> uniqueInvitees = new LinkedHashSet<>();
        if (request.inviteeUserIds() != null) {
            uniqueInvitees.addAll(request.inviteeUserIds().stream()
                    .filter(StringUtils::hasText)
                    .filter(inviteeUserId -> !inviteeUserId.equals(leader.getUserId()))
                    .toList());
        }

        if (uniqueInvitees.size() + 1 > MAX_GROUP_MEMBER_COUNT) {
            throw new IllegalStateException("그룹 멤버 수가 최대 " + MAX_GROUP_MEMBER_COUNT + "명에 도달했습니다.");
        }
    }

    private void createInitialInvitations(Group group, Member leader, List<String> inviteeUserIds) {
        if (inviteeUserIds == null || inviteeUserIds.isEmpty()) {
            return;
        }

        Set<String> uniqueInvitees = new LinkedHashSet<>(inviteeUserIds);
        for (String inviteeUserId : uniqueInvitees) {
            if (!StringUtils.hasText(inviteeUserId) || inviteeUserId.equals(leader.getUserId())) {
                continue;
            }

            Member invitee = memberRepository.findByUserId(inviteeUserId)
                    .orElseThrow(() -> new IllegalArgumentException("Invitee member was not found: " + inviteeUserId));

            GroupInvitation invitation = invitationRepository.save(
                    GroupInvitation.builder()
                            .group(group)
                            .inviteeUserId(invitee.getUserId())
                            .status(InvitationStatus.PENDING)
                            .build()
            );

            sendWsAfterCommit(
                    "/topic/group/" + group.getId() + "/invite",
                    Map.of(
                            "event", "GROUP_INVITATION_CREATED",
                            "groupId", group.getId(),
                            "invitationId", invitation.getId(),
                            "inviteeUserId", invitee.getUserId()
                    )
            );

            runAfterCommit(() -> {
                sendUserNotification(
                        invitee.getUserKey(),
                        "GROUP_INVITATION_RECEIVED",
                        "모임 초대가 도착했어요",
                        group.getGroupName() + " 모임에 초대되었어요."
                );
                pushNotificationService.sendGroupNotificationToUserKey(
                        invitee.getUserKey(),
                        "모임 초대가 도착했어요",
                        group.getGroupName() + " 모임에 초대되었어요.",
                        "/group-account/list"
                );
            });
        }
    }

    private String resolveMemberName(GroupMember member) {
        return memberRepository.findByUserKey(member.getUserKey())
                .map(found -> found.getUserName() != null ? found.getUserName() : found.getUserId())
                .orElse(member.getUserId());
    }

    private String resolveVoteStatus(Map<String, Boolean> voteMap, String userKey) {
        if (!voteMap.containsKey(userKey)) {
            return "PENDING";
        }
        return Boolean.TRUE.equals(voteMap.get(userKey)) ? "APPROVED" : "REJECTED";
    }

    private void notifyGroupMembers(Group group, String event, String title, String body) {
        groupMemberRepository.findByGroup(group).forEach(member ->
                sendUserNotification(member.getUserKey(), event, title, body)
        );
    }

    private void sendUserNotification(String userKey, String event, String title, String body) {
        if (!StringUtils.hasText(userKey)) {
            return;
        }
        messagingTemplate.convertAndSend(
                "/topic/notifications/" + userKey,
                Map.of(
                        "event", event,
                        "title", title,
                        "body", body,
                        "timestamp", LocalDateTime.now().toString()
                )
        );
    }

    private GroupHomeMemberResponse toGroupHomeMemberResponse(Group group, GroupMember member) {
        Member foundMember = memberRepository.findByUserKey(member.getUserKey()).orElse(null);
        AppUser appUser = foundMember != null ? foundMember.getAppUser() : null;
        Account personalAccount = accountRepository.findByUserKeyAndAccountType(member.getUserKey(), AccountType.PERSONAL)
                .orElse(null);
        String avatarUrl = appUser == null || !StringUtils.hasText(appUser.getProfileImageKey())
                ? null
                : s3Uploader.generatePresignedGetUrl(
                appUser.getProfileImageKey(),
                GROUP_IMAGE_PRESIGNED_GET_EXPIRE_SECONDS
        );

        return GroupHomeMemberResponse.builder()
                .appUserId(appUser != null ? appUser.getId() : null)
                .userKey(member.getUserKey())
                .userId(member.getUserId())
                .name(foundMember != null && foundMember.getUserName() != null
                        ? foundMember.getUserName()
                        : member.getUserId())
                .displayName(personalAccount != null && StringUtils.hasText(personalAccount.getAccountName())
                        ? personalAccount.getAccountName()
                        : null)
                .role(group.getLeaderUserKey().equals(member.getUserKey()) ? "LEADER" : "MEMBER")
                .avatarUrl(avatarUrl)
                .build();
    }

    private String generateStockAccountNumber() {
        for (int attempt = 0; attempt < 10; attempt++) {
            String accountNumber = String.format("%016d",
                    ThreadLocalRandom.current().nextLong(100_000_000_000_000L, 1_000_000_000_000_000L));
            if (!groupRepository.existsByStockAccountNumber(accountNumber)) {
                return accountNumber;
            }
        }
        throw new IllegalStateException("Failed to generate a unique group stock account number.");
    }

    private Map<String, Object> toGroupSummary(Group group) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("groupId", group.getId());
        result.put("groupName", group.getGroupName());
        result.put("leaderUserKey", group.getLeaderUserKey());
        result.put("stockAccountNumber", group.getStockAccountNumber());
        result.put("stockAccountName", group.getStockAccountName());
        result.put("groupImageUrl", buildGroupImageUrl(group));
        result.put("category", group.getCategory());
        result.put("targetAmount", group.getTargetAmount());
        result.put("memberContribution", group.getMemberContribution());
        result.put("endDate", group.getEndDate());
        result.put("cashBalance", group.getCashBalance());
        result.put("status", group.getStatus().name());
        result.put("createdAt", group.getCreatedAt());
        return result;
    }

    private GroupCreateResponse toGroupCreateResponse(Group group) {
        return GroupCreateResponse.builder()
                .id(group.getId())
                .groupName(group.getGroupName())
                .leaderUserKey(group.getLeaderUserKey())
                .stockAccountNumber(group.getStockAccountNumber())
                .stockAccountName(group.getStockAccountName())
                .cashBalance(group.getCashBalance())
                .status(group.getStatus().name())
                .createdAt(group.getCreatedAt())
                .groupImageUrl(buildGroupImageUrl(group))
                .category(group.getCategory())
                .targetAmount(group.getTargetAmount())
                .memberContribution(group.getMemberContribution())
                .endDate(group.getEndDate())
                .build();
    }

    private GroupInviteCandidateResponse toInviteCandidateResponse(AppUser appUser, Member member) {
        return GroupInviteCandidateResponse.builder()
                .appUserId(appUser.getId())
                .userKey(member.getUserKey())
                .userId(member.getUserId())
                .name(appUser.getName())
                .handle("@" + member.getUserId())
                .avatarUrl(appUser.getProfileImageKey() == null
                        ? null
                        : s3Uploader.generatePresignedGetUrl(appUser.getProfileImageKey(), GROUP_IMAGE_PRESIGNED_GET_EXPIRE_SECONDS))
                .build();
    }

    private GroupInvitationResponse toGroupInvitationResponse(GroupInvitation invitation) {
        Group group = invitation.getGroup();
        return GroupInvitationResponse.builder()
                .id(invitation.getId())
                .inviteeUserId(invitation.getInviteeUserId())
                .status(invitation.getStatus().name())
                .createdAt(invitation.getCreatedAt())
                .group(GroupInvitationResponse.GroupInvitationGroup.builder()
                        .id(group.getId())
                        .groupName(group.getGroupName())
                        .stockAccountNumber(group.getStockAccountNumber())
                        .build())
                .build();
    }

    private GroupSentInvitationResponse toGroupSentInvitationResponse(GroupInvitation invitation) {
        Member invitee = memberRepository.findByUserId(invitation.getInviteeUserId()).orElse(null);
        AppUser inviteeUser = invitee != null ? invitee.getAppUser() : null;

        return GroupSentInvitationResponse.builder()
                .id(invitation.getId())
                .inviteeUserId(invitation.getInviteeUserId())
                .inviteeName(invitee != null && StringUtils.hasText(invitee.getUserName())
                        ? invitee.getUserName()
                        : invitation.getInviteeUserId())
                .inviteeHandle("@" + invitation.getInviteeUserId())
                .inviteeAvatarUrl(inviteeUser != null && StringUtils.hasText(inviteeUser.getProfileImageKey())
                        ? s3Uploader.generatePresignedGetUrl(inviteeUser.getProfileImageKey(), GROUP_IMAGE_PRESIGNED_GET_EXPIRE_SECONDS)
                        : null)
                .status(invitation.getStatus().name())
                .createdAt(invitation.getCreatedAt())
                .build();
    }

    private boolean matchesInviteCandidate(GroupInviteCandidateResponse candidate, String normalizedQuery) {
        if (!StringUtils.hasText(normalizedQuery)) {
            return true;
        }

        return candidate.name().toLowerCase().contains(normalizedQuery)
                || candidate.userId().toLowerCase().contains(normalizedQuery)
                || candidate.handle().toLowerCase().contains(normalizedQuery);
    }

    private String buildGroupImageUrl(Group group) {
        if (!StringUtils.hasText(group.getGroupImageKey())) {
            return null;
        }
        return s3Uploader.generatePresignedGetUrl(group.getGroupImageKey(), GROUP_IMAGE_PRESIGNED_GET_EXPIRE_SECONDS);
    }

    private String extractImageExtension(String contentType) {
        return switch (contentType) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };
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

    private void sendWsAfterCommit(String destination, Object payload) {
        if (TransactionSynchronizationManager.isActualTransactionActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    messagingTemplate.convertAndSend(destination, payload);
                }
            });
        } else {
            messagingTemplate.convertAndSend(destination, payload);
        }
    }

    private void runAfterCommit(Runnable action) {
        if (TransactionSynchronizationManager.isActualTransactionActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    action.run();
                }
            });
        } else {
            action.run();
        }
    }
}
