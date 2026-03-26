package com.ssafy.backend.domain.group.service;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.entity.enums.AccountType;
import com.ssafy.backend.domain.account.repository.AccountRepository;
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
import com.ssafy.backend.domain.invest.order.entity.OrderType;
import com.ssafy.backend.domain.member.repository.MemberRepository;
import com.ssafy.backend.domain.notification.service.PushNotificationService;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.repository.StockRepository;
import com.ssafy.backend.domain.stock.service.StockMarketDataService;
import com.ssafy.backend.domain.stock.service.StockTradingWindowService;
import org.springframework.util.StringUtils;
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
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
@RequiredArgsConstructor
@Slf4j
public class InvestVoteService {
    private static final MarketType SERVICE_MARKET = MarketType.KOSPI;

    private final InvestVoteRepository investVoteRepository;
    private final InvestVoteRecordRepository investVoteRecordRepository;
    private final GroupRepository groupRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final MemberRepository memberRepository;
    private final AccountRepository accountRepository;
    private final StockRepository stockRepository;
    private final StockMarketDataService stockMarketDataService;
    private final StockTradingWindowService stockTradingWindowService;
    private final SimpMessagingTemplate messagingTemplate;
    private final PushNotificationService pushNotificationService;

    @Transactional
    public InvestVote propose(
            String proposerUserKey,
            Long groupId,
            String title,
            String stockCode,
            String stockName,
            Long amount,
            OrderType orderType,
            Long limitPrice,
            String reason
    ) {
        Group group = getActiveGroup(groupId);
        validateGroupMember(group, proposerUserKey);
        OrderType normalizedOrderType = orderType == null ? OrderType.MARKET : orderType;
        validateOrderType(normalizedOrderType, limitPrice);

        long balance = group.getCashBalance();
        if (balance < amount) {
            throw new IllegalStateException("Not enough group cash balance. current balance: " + balance);
        }

        InvestVote vote = investVoteRepository.save(
                InvestVote.builder()
                        .group(group)
                        .proposerUserKey(proposerUserKey)
                        .title(title)
                        .stockCode(stockCode)
                        .stockName(stockName)
                        .amount(amount)
                        .orderType(normalizedOrderType)
                        .limitPrice(normalizedOrderType == OrderType.LIMIT ? limitPrice : null)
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
        payload.put("orderType", normalizedOrderType.name());
        payload.put("limitPrice", normalizedOrderType == OrderType.LIMIT ? limitPrice : null);
        payload.put("reason", reason == null ? "" : reason);
        payload.put("proposer", proposerUserKey);
        payload.put("totalMembers", totalMembers);
        payload.put("agreedCount", 0);
        payload.put("status", vote.getStatus().name());
        sendWsAfterCommit("/topic/group/" + groupId + "/invest-vote", payload);

        notifyGroupMembers(
                group,
                "GROUP_INVEST_PROPOSED",
                "모임 투자 투표가 시작되었습니다",
                group.getGroupName() + " 모임에서 " + stockName + " 투자 제안 투표가 시작되었습니다."
        );
        pushNotificationService.sendGroupNotificationToUserKeys(
                groupMemberRepository.findByGroup(group).stream().map(GroupMember::getUserKey).toList(),
                "모임 투자 투표가 시작되었습니다",
                group.getGroupName() + " 모임에서 " + stockName + " 투자 제안 투표가 시작되었습니다.",
                "/group-account/vote-progress?voteId=" + vote.getId() + "&groupId=" + group.getId()
        );

        return vote;
    }

    @Transactional
    public void vote(String userKey, Long voteId, boolean agreed) {
        InvestVote vote = getInvestVote(voteId);
        if (vote.getStatus() != VoteStatus.IN_PROGRESS) {
            throw new IllegalStateException("This vote is no longer in progress.");
        }

        Group group = vote.getGroup();
        validateGroupMember(group, userKey);
        if (investVoteRecordRepository.existsByInvestVoteAndUserKey(vote, userKey)) {
            throw new IllegalStateException("You have already voted on this proposal.");
        }

        investVoteRecordRepository.save(
                InvestVoteRecord.builder()
                        .investVote(vote)
                        .userKey(userKey)
                        .agreed(agreed)
                        .build()
        );

        log.info(
                "group invest vote recorded: voteId={}, groupId={}, userKey={}, agreed={}, status={}",
                vote.getId(),
                group.getId(),
                userKey,
                agreed,
                vote.getStatus()
        );

        if (!agreed) {
            rejectVote(vote, "A member rejected the proposal.");
            return;
        }

        long totalMembers = groupMemberRepository.countByGroup(group);
        long agreedCount = investVoteRecordRepository.countByInvestVoteAndAgreed(vote, true);
        log.info(
                "group invest vote agree path: voteId={}, groupId={}, totalMembers={}, agreedCount={}, status={}",
                vote.getId(),
                group.getId(),
                totalMembers,
                agreedCount,
                vote.getStatus()
        );

        if (agreedCount == totalMembers) {
            log.info("group invest vote unanimous approval: voteId={}, groupId={}", vote.getId(), group.getId());
            markAwaitingExecutionConfirm(vote);
            return;
        }

        sendWsAfterCommit(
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

        notifyGroupMembers(
                group,
                "GROUP_INVEST_VOTE_UPDATED",
                "모임 투자 투표가 진행 중입니다",
                group.getGroupName() + " 모임 투자 투표 현황이 업데이트되었습니다."
        );
        pushNotificationService.sendGroupNotificationToUserKeys(
                groupMemberRepository.findByGroup(group).stream().map(GroupMember::getUserKey).toList(),
                "모임 투자 투표가 진행 중입니다",
                group.getGroupName() + " 모임 투자 투표 현황이 업데이트되었습니다.",
                "/group-account/vote-progress?voteId=" + vote.getId() + "&groupId=" + group.getId()
        );
    }

    @Transactional
    public void confirmExecution(String userKey, Long voteId, boolean confirmed) {
        InvestVote vote = getInvestVote(voteId);
        Group group = vote.getGroup();

        if (!group.getLeaderUserKey().equals(userKey)) {
            throw new IllegalStateException("Only the group leader can confirm execution.");
        }
        if (vote.getStatus() != VoteStatus.AWAITING_EXECUTION_CONFIRM) {
            throw new IllegalStateException("This vote is not awaiting execution confirmation.");
        }

        if (!confirmed) {
            vote.setStatus(VoteStatus.CANCELED);
            vote.setCompletedAt(LocalDateTime.now());
            investVoteRepository.save(vote);

            sendWsAfterCommit(
                    "/topic/group/" + group.getId() + "/invest-vote",
                    Map.of(
                            "event", "INVEST_EXECUTION_CANCELED",
                            "voteId", vote.getId(),
                            "groupId", group.getId(),
                            "status", vote.getStatus().name(),
                            "message", "The leader canceled the execution."
                    )
            );
            notifyGroupMembers(
                    group,
                    "GROUP_INVEST_EXECUTION_CANCELED",
                    "모임 투자 실행이 취소되었습니다",
                    group.getGroupName() + " 모임 투자 실행이 리더에 의해 취소되었습니다."
            );
            pushNotificationService.sendGroupNotificationToUserKeys(
                    groupMemberRepository.findByGroup(group).stream().map(GroupMember::getUserKey).toList(),
                    "모임 투자 실행이 취소되었습니다",
                    group.getGroupName() + " 모임 투자 실행이 리더에 의해 취소되었습니다.",
                    "/group-account?groupId=" + group.getId()
            );
            return;
        }

        executeInvestment(vote, group);
    }

    @Transactional(readOnly = true)
    public List<GroupVoteSummaryResponse> getVotes(Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("Group not found."));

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
                        .displayName(accountRepository.findByUserKeyAndAccountType(member.getUserKey(), AccountType.PERSONAL)
                                .map(Account::getAccountName)
                                .filter(StringUtils::hasText)
                                .orElse(null))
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
                .orderType(vote.getOrderType())
                .limitPrice(vote.getLimitPrice())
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

        sendWsAfterCommit(
                "/topic/group/" + vote.getGroup().getId() + "/invest-vote",
                Map.of(
                        "event", "INVEST_VOTE_REJECTED",
                        "voteId", vote.getId(),
                        "groupId", vote.getGroup().getId(),
                        "reason", reason,
                        "status", vote.getStatus().name()
                )
        );

        notifyGroupMembers(
                vote.getGroup(),
                "GROUP_INVEST_VOTE_REJECTED",
                "모임 투자 제안이 부결되었습니다",
                vote.getGroup().getGroupName() + " 모임 투자 제안이 부결되었습니다."
        );
        pushNotificationService.sendGroupNotificationToUserKeys(
                groupMemberRepository.findByGroup(vote.getGroup()).stream().map(GroupMember::getUserKey).toList(),
                "모임 투자 제안이 부결되었습니다",
                vote.getGroup().getGroupName() + " 모임 투자 제안이 부결되었습니다.",
                "/group-account?groupId=" + vote.getGroup().getId()
        );
    }

    private void markAwaitingExecutionConfirm(InvestVote vote) {
        vote.setStatus(VoteStatus.AWAITING_EXECUTION_CONFIRM);
        investVoteRepository.save(vote);

        long totalMembers = groupMemberRepository.countByGroup(vote.getGroup());
        log.info(
                "group invest vote awaiting execution confirm: voteId={}, groupId={}, totalMembers={}",
                vote.getId(),
                vote.getGroup().getId(),
                totalMembers
        );

        sendWsAfterCommit(
                "/topic/group/" + vote.getGroup().getId() + "/invest-vote",
                Map.of(
                        "event", "INVEST_VOTE_UNANIMOUS_APPROVED",
                        "voteId", vote.getId(),
                        "groupId", vote.getGroup().getId(),
                        "totalMembers", totalMembers,
                        "agreedCount", totalMembers,
                        "status", vote.getStatus().name(),
                        "message", "All members approved. Waiting for leader confirmation."
                )
        );

        notifyGroupMembers(
                vote.getGroup(),
                "GROUP_INVEST_VOTE_APPROVED",
                "모임 투자 제안이 만장일치 승인되었습니다",
                vote.getGroup().getGroupName() + " 모임 투자 제안이 승인되어 리더 확인을 기다리고 있습니다."
        );
        pushNotificationService.sendGroupNotificationToUserKeys(
                groupMemberRepository.findByGroup(vote.getGroup()).stream().map(GroupMember::getUserKey).toList(),
                "모임 투자 제안이 만장일치 승인되었습니다",
                vote.getGroup().getGroupName() + " 모임 투자 제안이 승인되어 리더 확인을 기다리고 있습니다.",
                "/group-account/confirm-invest?voteId=" + vote.getId()
        );
    }

    private void executeInvestment(InvestVote vote, Group group) {
        if (!stockTradingWindowService.isTradingAvailableNow()) {
            throw new IllegalStateException(stockTradingWindowService.getTradingWindowMessage());
        }

        Stock stock = stockRepository.findByCodeAndMarketAndActiveTrue(vote.getStockCode(), SERVICE_MARKET)
                .orElseThrow(() -> new IllegalArgumentException("Stock not found for execution."));
        StockPriceResponse currentPrice = stockMarketDataService.getCurrentPrice(stock);
        long executionPrice = currentPrice.getCurrentPrice();
        if (executionPrice <= 0L) {
            throw new IllegalStateException("Failed to resolve current market price for group investment.");
        }

        if (vote.getOrderType() == OrderType.LIMIT) {
            Long limitPrice = vote.getLimitPrice();
            if (limitPrice == null || limitPrice <= 0L) {
                throw new IllegalStateException("Limit group investment requires a valid price.");
            }
            if (executionPrice > limitPrice) {
                throw new IllegalStateException("현재가가 지정가보다 높아 아직 체결할 수 없습니다.");
            }
        }

        long affordableQuantity = vote.getAmount() / executionPrice;
        if (affordableQuantity <= 0L) {
            throw new IllegalStateException("현재가 기준으로 매수 가능한 수량이 없습니다.");
        }

        long executedAmount = affordableQuantity * executionPrice;
        long balance = group.getCashBalance();
        if (balance < executedAmount) {
            throw new IllegalStateException("Not enough group cash balance at execution time. current balance: " + balance);
        }

        group.setCashBalance(group.getCashBalance() - executedAmount);
        groupRepository.save(group);

        vote.setAmount(executedAmount);
        vote.setExecutionQuantity(affordableQuantity);
        vote.setExecutionPrice(executionPrice);
        vote.setStatus(VoteStatus.EXECUTED);
        vote.setCompletedAt(LocalDateTime.now());
        investVoteRepository.save(vote);

        sendWsAfterCommit(
                "/topic/group/" + group.getId() + "/invest-vote",
                Map.ofEntries(
                        Map.entry("event", "INVEST_EXECUTION_CONFIRMED"),
                        Map.entry("voteId", vote.getId()),
                        Map.entry("groupId", group.getId()),
                        Map.entry("stockCode", vote.getStockCode()),
                        Map.entry("stockName", vote.getStockName()),
                        Map.entry("amount", executedAmount),
                        Map.entry("quantity", affordableQuantity),
                        Map.entry("executionPrice", executionPrice),
                        Map.entry("cashBalance", group.getCashBalance()),
                        Map.entry("status", vote.getStatus().name()),
                        Map.entry("message", "The group investment was executed successfully.")
                )
        );

        notifyGroupMembers(
                group,
                "GROUP_INVEST_EXECUTED",
                "모임 투자가 실행되었습니다",
                group.getGroupName() + " 모임에서 " + vote.getStockName() + " 투자가 실행되었습니다."
        );
        pushNotificationService.sendGroupNotificationToUserKeys(
                groupMemberRepository.findByGroup(group).stream().map(GroupMember::getUserKey).toList(),
                "모임 투자가 실행되었습니다",
                group.getGroupName() + " 모임에서 " + vote.getStockName() + " 투자가 실행되었습니다.",
                "/portfolio/group?groupId=" + group.getId()
        );
    }

    private InvestVote getInvestVote(Long voteId) {
        return investVoteRepository.findById(voteId)
                .orElseThrow(() -> new IllegalArgumentException("Invest vote not found."));
    }

    private Group getActiveGroup(Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new IllegalArgumentException("Group not found: " + groupId));
        if (group.getStatus() == GroupStatus.DISSOLVED) {
            throw new IllegalStateException("This group has already been dissolved.");
        }
        return group;
    }

    private void validateGroupMember(Group group, String userKey) {
        if (!groupMemberRepository.existsByGroupAndUserKey(group, userKey)) {
            throw new IllegalStateException("You are not a member of this group.");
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
    }

    private String resolveVoteStatus(Map<String, Boolean> voteMap, String userKey) {
        if (!voteMap.containsKey(userKey)) {
            return "PENDING";
        }
        return voteMap.get(userKey) ? "APPROVED" : "REJECTED";
    }

    private void validateOrderType(OrderType orderType, Long limitPrice) {
        if (orderType == OrderType.LIMIT && (limitPrice == null || limitPrice <= 0L)) {
            throw new IllegalArgumentException("Limit order requires a positive price.");
        }
    }

    private void notifyGroupMembers(Group group, String event, String title, String body) {
        groupMemberRepository.findByGroup(group).forEach(member -> {
            if (!StringUtils.hasText(member.getUserKey())) {
                return;
            }
            messagingTemplate.convertAndSend(
                    "/topic/notifications/" + member.getUserKey(),
                    Map.of(
                            "event", event,
                            "title", title,
                            "body", body,
                            "timestamp", LocalDateTime.now().toString()
                    )
            );
        });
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
}
