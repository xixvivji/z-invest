package com.ssafy.backend.domain.invest.stockaccount.service;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.entity.enums.AccountType;
import com.ssafy.backend.domain.account.repository.AccountRepository;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.auth.service.FinanceLinkService;
import com.ssafy.backend.domain.invest.order.entity.OrderType;
import com.ssafy.backend.domain.invest.stockaccount.dto.CreateGroupOrderProposalRequest;
import com.ssafy.backend.domain.invest.stockaccount.dto.CreateGroupStockAccountRequest;
import com.ssafy.backend.domain.invest.stockaccount.dto.GroupOrderProposalResponse;
import com.ssafy.backend.domain.invest.stockaccount.dto.GroupOrderVoteRequest;
import com.ssafy.backend.domain.invest.stockaccount.dto.GroupOrderVoteResponse;
import com.ssafy.backend.domain.invest.stockaccount.dto.InviteGroupMemberRequest;
import com.ssafy.backend.domain.invest.stockaccount.dto.StockAccountMemberResponse;
import com.ssafy.backend.domain.invest.stockaccount.dto.StockAccountResponse;
import com.ssafy.backend.domain.invest.stockaccount.entity.GroupOrderProposal;
import com.ssafy.backend.domain.invest.stockaccount.entity.GroupOrderProposalStatus;
import com.ssafy.backend.domain.invest.stockaccount.entity.GroupOrderVote;
import com.ssafy.backend.domain.invest.stockaccount.entity.GroupOrderVoteDecision;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccount;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccountMember;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccountMemberRole;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccountMemberStatus;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccountStatus;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccountType;
import com.ssafy.backend.domain.invest.stockaccount.repository.GroupOrderProposalRepository;
import com.ssafy.backend.domain.invest.stockaccount.repository.GroupOrderVoteRepository;
import com.ssafy.backend.domain.invest.stockaccount.repository.StockAccountMemberRepository;
import com.ssafy.backend.domain.invest.stockaccount.repository.StockAccountRepository;
import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.repository.StockRepository;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.exception.ForbiddenException;
import com.ssafy.backend.global.exception.NotFoundException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class StockAccountService {
    private static final MarketType SERVICE_MARKET = MarketType.KOSPI;

    private final AppUserResolver appUserResolver;
    private final AppUserRepository appUserRepository;
    private final FinanceLinkService financeLinkService;
    private final AccountRepository accountRepository;
    private final StockAccountRepository stockAccountRepository;
    private final StockAccountMemberRepository stockAccountMemberRepository;
    private final StockRepository stockRepository;
    private final GroupOrderProposalRepository groupOrderProposalRepository;
    private final GroupOrderVoteRepository groupOrderVoteRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public StockAccount ensurePersonalStockAccount(AppUser appUser) {
        return stockAccountRepository.findByOwnerAppUserAndType(appUser, StockAccountType.PERSONAL)
                .orElseGet(() -> stockAccountRepository.save(
                        StockAccount.builder()
                                .ownerAppUser(appUser)
                                .type(StockAccountType.PERSONAL)
                                .status(StockAccountStatus.ACTIVE)
                                .accountNumber(generateAccountNumber("P", appUser.getId()))
                                .nickname(appUser.getName() + " Personal")
                                .linkedCashAccountNo(resolvePersonalCashAccountNo(appUser))
                                .build()
                ));
    }

    @Transactional
    public StockAccountResponse getMyPersonalStockAccount(String userId) {
        return StockAccountResponse.from(ensurePersonalStockAccount(appUserResolver.resolve(userId)));
    }

    @Transactional(readOnly = true)
    public List<StockAccountResponse> getMyGroupStockAccounts(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        return stockAccountMemberRepository.findAllByAppUserAndStatusOrderByCreatedAtDesc(
                        appUser,
                        StockAccountMemberStatus.ACTIVE
                ).stream()
                .map(StockAccountMember::getStockAccount)
                .filter(stockAccount -> stockAccount.getType() == StockAccountType.GROUP)
                .map(StockAccountResponse::from)
                .toList();
    }

    @Transactional
    public StockAccountResponse createGroupStockAccount(String userId, CreateGroupStockAccountRequest request) {
        AppUser appUser = appUserResolver.resolve(userId);
        StockAccount stockAccount = stockAccountRepository.save(
                StockAccount.builder()
                        .ownerAppUser(appUser)
                        .type(StockAccountType.GROUP)
                        .status(StockAccountStatus.ACTIVE)
                        .accountNumber(generateAccountNumber("G", System.nanoTime()))
                        .nickname(request.getNickname().trim())
                        .linkedCashAccountNo(request.getLinkedCashAccountNo().trim())
                        .build()
        );

        stockAccountMemberRepository.save(
                StockAccountMember.builder()
                        .stockAccount(stockAccount)
                        .appUser(appUser)
                        .role(StockAccountMemberRole.LEADER)
                        .status(StockAccountMemberStatus.ACTIVE)
                        .joinedAt(LocalDateTime.now())
                        .build()
        );
        broadcastGroupEvent(stockAccount.getId(), "GROUP_STOCK_ACCOUNT_CREATED", Map.of(
                "stockAccountId", stockAccount.getId(),
                "nickname", stockAccount.getNickname(),
                "linkedCashAccountNo", stockAccount.getLinkedCashAccountNo()
        ));
        return StockAccountResponse.from(stockAccount);
    }

    @Transactional
    public StockAccountMemberResponse inviteGroupMember(
            String userId,
            Long stockAccountId,
            InviteGroupMemberRequest request
    ) {
        AppUser inviter = appUserResolver.resolve(userId);
        StockAccount stockAccount = getGroupStockAccount(stockAccountId);
        validateLeader(inviter, stockAccount);

        AppUser invitedUser = appUserRepository.findByEmail(request.getEmail().trim())
                .orElseThrow(() -> new NotFoundException("Invited user not found."));

        StockAccountMember member = stockAccountMemberRepository.findByStockAccountAndAppUser(stockAccount, invitedUser)
                .orElseGet(() -> StockAccountMember.builder()
                        .stockAccount(stockAccount)
                        .appUser(invitedUser)
                        .role(StockAccountMemberRole.MEMBER)
                        .build());

        member.setStatus(StockAccountMemberStatus.INVITED);
        StockAccountMember savedMember = stockAccountMemberRepository.save(member);
        broadcastGroupEvent(stockAccount.getId(), "GROUP_MEMBER_INVITED", Map.of(
                "stockAccountId", stockAccount.getId(),
                "email", invitedUser.getEmail(),
                "name", invitedUser.getName()
        ));
        return StockAccountMemberResponse.from(savedMember);
    }

    @Transactional
    public StockAccountMemberResponse acceptGroupInvite(String userId, Long stockAccountId) {
        AppUser appUser = appUserResolver.resolve(userId);
        StockAccount stockAccount = getGroupStockAccount(stockAccountId);
        StockAccountMember member = stockAccountMemberRepository.findByStockAccountAndAppUser(stockAccount, appUser)
                .orElseThrow(() -> new NotFoundException("Group invitation not found."));

        member.setStatus(StockAccountMemberStatus.ACTIVE);
        member.setJoinedAt(LocalDateTime.now());
        StockAccountMember savedMember = stockAccountMemberRepository.save(member);
        broadcastGroupEvent(stockAccount.getId(), "GROUP_MEMBER_ACCEPTED", Map.of(
                "stockAccountId", stockAccount.getId(),
                "email", appUser.getEmail(),
                "name", appUser.getName()
        ));
        return StockAccountMemberResponse.from(savedMember);
    }

    @Transactional(readOnly = true)
    public List<StockAccountMemberResponse> getGroupMembers(String userId, Long stockAccountId) {
        AppUser appUser = appUserResolver.resolve(userId);
        StockAccount stockAccount = getGroupStockAccount(stockAccountId);
        validateMember(appUser, stockAccount);
        return stockAccountMemberRepository.findAllByStockAccountAndStatusOrderByCreatedAtAsc(
                        stockAccount,
                        StockAccountMemberStatus.ACTIVE
                ).stream()
                .map(StockAccountMemberResponse::from)
                .toList();
    }

    @Transactional
    public GroupOrderProposalResponse createGroupProposal(
            String userId,
            Long stockAccountId,
            CreateGroupOrderProposalRequest request
    ) {
        AppUser appUser = appUserResolver.resolve(userId);
        StockAccount stockAccount = getGroupStockAccount(stockAccountId);
        validateActiveMember(appUser, stockAccount);
        validateProposalPrice(request);

        Stock stock = stockRepository.findByCodeAndMarketAndActiveTrue(request.getStockCode().trim(), SERVICE_MARKET)
                .orElseThrow(() -> new NotFoundException("Stock not found."));

        GroupOrderProposal proposal = groupOrderProposalRepository.save(
                GroupOrderProposal.builder()
                        .stockAccount(stockAccount)
                        .proposerAppUser(appUser)
                        .stock(stock)
                        .side(request.getSide())
                        .orderType(request.getOrderType())
                        .quantity(request.getQuantity())
                        .requestedPrice(request.getPrice())
                        .note(request.getNote())
                        .status(GroupOrderProposalStatus.PENDING_VOTE)
                        .build()
        );
        broadcastProposalEvent(proposal, "GROUP_ORDER_PROPOSED");
        return GroupOrderProposalResponse.from(proposal);
    }

    @Transactional(readOnly = true)
    public List<GroupOrderProposalResponse> getGroupProposals(String userId, Long stockAccountId) {
        AppUser appUser = appUserResolver.resolve(userId);
        StockAccount stockAccount = getGroupStockAccount(stockAccountId);
        validateMember(appUser, stockAccount);
        return groupOrderProposalRepository.findAllByStockAccountOrderByCreatedAtDesc(stockAccount).stream()
                .map(GroupOrderProposalResponse::from)
                .toList();
    }

    @Transactional
    public GroupOrderVoteResponse voteGroupProposal(String userId, Long proposalId, GroupOrderVoteRequest request) {
        AppUser appUser = appUserResolver.resolve(userId);
        GroupOrderProposal proposal = groupOrderProposalRepository.findById(proposalId)
                .orElseThrow(() -> new NotFoundException("Proposal not found."));
        validateActiveMember(appUser, proposal.getStockAccount());

        if (proposal.getStatus() != GroupOrderProposalStatus.PENDING_VOTE
                && proposal.getStatus() != GroupOrderProposalStatus.UNANIMOUS_APPROVED) {
            throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "Proposal is not accepting votes.");
        }

        GroupOrderVote vote = groupOrderVoteRepository.findByProposalAndVoterAppUser(proposal, appUser)
                .orElseGet(() -> GroupOrderVote.builder()
                        .proposal(proposal)
                        .voterAppUser(appUser)
                        .build());
        vote.setDecision(request.getDecision());
        vote.setVotedAt(LocalDateTime.now());
        GroupOrderVote savedVote = groupOrderVoteRepository.save(vote);
        refreshProposalStatus(proposal);
        GroupOrderProposal refreshedProposal = groupOrderProposalRepository.findById(proposal.getId()).orElse(proposal);
        broadcastProposalVoteEvent(refreshedProposal, savedVote);
        return GroupOrderVoteResponse.from(savedVote);
    }

    @Transactional
    public GroupOrderProposalResponse confirmGroupProposalExecution(String userId, Long proposalId) {
        AppUser appUser = appUserResolver.resolve(userId);
        GroupOrderProposal proposal = groupOrderProposalRepository.findById(proposalId)
                .orElseThrow(() -> new NotFoundException("Proposal not found."));
        validateLeader(appUser, proposal.getStockAccount());

        if (proposal.getStatus() != GroupOrderProposalStatus.UNANIMOUS_APPROVED
                && proposal.getStatus() != GroupOrderProposalStatus.AWAITING_EXECUTION_CONFIRM) {
            throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "Proposal is not ready for execution confirm.");
        }

        proposal.setStatus(GroupOrderProposalStatus.EXECUTION_CONFIRMED);
        proposal.setExecutionConfirmedAt(LocalDateTime.now());
        GroupOrderProposal savedProposal = groupOrderProposalRepository.save(proposal);
        broadcastProposalEvent(savedProposal, "GROUP_ORDER_EXECUTION_CONFIRMED");
        return GroupOrderProposalResponse.from(savedProposal);
    }

    private void refreshProposalStatus(GroupOrderProposal proposal) {
        List<StockAccountMember> activeMembers = stockAccountMemberRepository.findAllByStockAccountAndStatusOrderByCreatedAtAsc(
                proposal.getStockAccount(),
                StockAccountMemberStatus.ACTIVE
        );
        List<GroupOrderVote> votes = groupOrderVoteRepository.findAllByProposalOrderByCreatedAtAsc(proposal);

        if (votes.stream().anyMatch(vote -> vote.getDecision() == GroupOrderVoteDecision.REJECT)) {
            proposal.setStatus(GroupOrderProposalStatus.REJECTED);
            groupOrderProposalRepository.save(proposal);
            return;
        }

        boolean unanimous = activeMembers.size() > 0
                && votes.size() == activeMembers.size()
                && votes.stream().allMatch(vote -> vote.getDecision() == GroupOrderVoteDecision.APPROVE);

        if (unanimous) {
            proposal.setStatus(GroupOrderProposalStatus.AWAITING_EXECUTION_CONFIRM);
            proposal.setUnanimousApprovedAt(LocalDateTime.now());
            broadcastProposalEvent(proposal, "GROUP_ORDER_UNANIMOUS_APPROVED");
        } else {
            proposal.setStatus(GroupOrderProposalStatus.PENDING_VOTE);
        }
        groupOrderProposalRepository.save(proposal);
    }

    private void broadcastProposalVoteEvent(GroupOrderProposal proposal, GroupOrderVote vote) {
        long totalMembers = stockAccountMemberRepository.findAllByStockAccountAndStatusOrderByCreatedAtAsc(
                proposal.getStockAccount(),
                StockAccountMemberStatus.ACTIVE
        ).size();
        long approvedCount = groupOrderVoteRepository.findAllByProposalOrderByCreatedAtAsc(proposal).stream()
                .filter(item -> item.getDecision() == GroupOrderVoteDecision.APPROVE)
                .count();

        broadcastGroupEvent(proposal.getStockAccount().getId(), "GROUP_ORDER_VOTE_UPDATED", Map.of(
                "proposalId", proposal.getId(),
                "stockAccountId", proposal.getStockAccount().getId(),
                "status", proposal.getStatus().name(),
                "voterEmail", vote.getVoterAppUser().getEmail(),
                "decision", vote.getDecision().name(),
                "approvedCount", approvedCount,
                "totalMembers", totalMembers
        ));
    }

    private void broadcastProposalEvent(GroupOrderProposal proposal, String event) {
        broadcastGroupEvent(proposal.getStockAccount().getId(), event, Map.of(
                "proposalId", proposal.getId(),
                "stockAccountId", proposal.getStockAccount().getId(),
                "stockCode", proposal.getStock().getCode(),
                "stockName", proposal.getStock().getName(),
                "side", proposal.getSide().name(),
                "orderType", proposal.getOrderType().name(),
                "quantity", proposal.getQuantity(),
                "requestedPrice", proposal.getRequestedPrice() == null ? 0L : proposal.getRequestedPrice(),
                "status", proposal.getStatus().name()
        ));
    }

    private void broadcastGroupEvent(Long stockAccountId, String event, Map<String, Object> payload) {
        java.util.Map<String, Object> message = new java.util.LinkedHashMap<>(payload);
        message.put("event", event);
        messagingTemplate.convertAndSend("/topic/stock-account/" + stockAccountId, message);
    }

    private void validateProposalPrice(CreateGroupOrderProposalRequest request) {
        if (request.getOrderType() == OrderType.LIMIT && (request.getPrice() == null || request.getPrice() <= 0L)) {
            throw BusinessException.of(ErrorCode.INVALID_INPUT_VALUE, "Limit proposal requires a price.");
        }
    }

    private StockAccount getGroupStockAccount(Long stockAccountId) {
        StockAccount stockAccount = stockAccountRepository.findById(stockAccountId)
                .orElseThrow(() -> new NotFoundException("Stock account not found."));
        if (stockAccount.getType() != StockAccountType.GROUP) {
            throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "Group stock account is required.");
        }
        return stockAccount;
    }

    private void validateLeader(AppUser appUser, StockAccount stockAccount) {
        StockAccountMember member = stockAccountMemberRepository.findByStockAccountAndAppUser(stockAccount, appUser)
                .orElseThrow(() -> new ForbiddenException("Group leader access is required."));
        if (member.getStatus() != StockAccountMemberStatus.ACTIVE || member.getRole() != StockAccountMemberRole.LEADER) {
            throw new ForbiddenException("Group leader access is required.");
        }
    }

    private void validateMember(AppUser appUser, StockAccount stockAccount) {
        stockAccountMemberRepository.findByStockAccountAndAppUser(stockAccount, appUser)
                .orElseThrow(() -> new ForbiddenException("Group membership is required."));
    }

    private void validateActiveMember(AppUser appUser, StockAccount stockAccount) {
        StockAccountMember member = stockAccountMemberRepository.findByStockAccountAndAppUser(stockAccount, appUser)
                .orElseThrow(() -> new ForbiddenException("Active group membership is required."));
        if (member.getStatus() != StockAccountMemberStatus.ACTIVE) {
            throw new ForbiddenException("Active group membership is required.");
        }
    }

    private String resolvePersonalCashAccountNo(AppUser appUser) {
        String userKey = financeLinkService.getOrProvisionUserKey(appUser);
        return accountRepository.findByUserKeyAndAccountType(userKey, AccountType.PERSONAL)
                .map(Account::getAccountNo)
                .orElse(null);
    }

    private String generateAccountNumber(String prefix, Object value) {
        return prefix + "-" + String.format("%010d", Math.abs(String.valueOf(value).hashCode()));
    }
}
