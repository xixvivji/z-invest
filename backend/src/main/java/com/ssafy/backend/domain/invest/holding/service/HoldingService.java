package com.ssafy.backend.domain.invest.holding.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.auth.service.FinanceLinkService;
import com.ssafy.backend.domain.group.entity.Group;
import com.ssafy.backend.domain.group.entity.enums.GroupStatus;
import com.ssafy.backend.domain.group.repository.GroupMemberRepository;
import com.ssafy.backend.domain.invest.account.entity.InvestmentAccount;
import com.ssafy.backend.domain.invest.account.service.InvestmentAccountService;
import com.ssafy.backend.domain.invest.holding.dto.HoldingResponse;
import com.ssafy.backend.domain.invest.holding.dto.PortfolioDashboardResponse;
import com.ssafy.backend.domain.invest.holding.dto.PortfolioSummaryResponse;
import com.ssafy.backend.domain.invest.holding.entity.Holding;
import com.ssafy.backend.domain.invest.holding.repository.HoldingRepository;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.service.StockMarketDataService;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.exception.NotFoundException;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class HoldingService {

    private final HoldingRepository holdingRepository;
    private final AppUserRepository appUserRepository;
    private final AppUserResolver appUserResolver;
    private final StockMarketDataService stockMarketDataService;
    private final FinanceLinkService financeLinkService;
    private final GroupMemberRepository groupMemberRepository;
    private final InvestmentAccountService investmentAccountService;

    @Transactional(readOnly = true)
    public List<HoldingResponse> getHoldings(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        InvestmentAccount investmentAccount = investmentAccountService.getDefaultInvestmentAccount(appUser);
        return getHoldingResponses(investmentAccount);
    }

    @Transactional(readOnly = true)
    public List<HoldingResponse> getPublicHoldings(Long appUserId) {
        InvestmentAccount investmentAccount = getPublicInvestmentAccount(appUserId, true);
        return getHoldingResponses(investmentAccount);
    }

    @Transactional(readOnly = true)
    public PortfolioSummaryResponse getPortfolioSummary(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        InvestmentAccount investmentAccount = investmentAccountService.getDefaultInvestmentAccount(appUser);
        return buildPortfolioSummary(investmentAccount);
    }

    @Transactional(readOnly = true)
    public PortfolioSummaryResponse getPublicPortfolioSummary(Long appUserId) {
        InvestmentAccount investmentAccount = getPublicInvestmentAccount(appUserId, true);
        return buildPortfolioSummary(investmentAccount);
    }

    @Transactional(readOnly = true)
    public PortfolioDashboardResponse getPortfolioDashboard(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        InvestmentAccount investmentAccount = investmentAccountService.getDefaultInvestmentAccount(appUser);
        return buildPortfolioDashboard(investmentAccount, true);
    }

    @Transactional(readOnly = true)
    public PortfolioDashboardResponse getPublicPortfolioDashboard(Long appUserId) {
        InvestmentAccount investmentAccount = getPublicInvestmentAccount(appUserId, true);
        return buildPortfolioDashboard(investmentAccount, false);
    }

    @Transactional(readOnly = true)
    public Holding getHolding(AppUser appUser, Stock stock) {
        InvestmentAccount investmentAccount = investmentAccountService.getDefaultInvestmentAccount(appUser);
        return getHolding(investmentAccount, stock);
    }

    @Transactional(readOnly = true)
    public Holding getHolding(InvestmentAccount investmentAccount, Stock stock) {
        return holdingRepository.findByInvestmentAccountAndStock(investmentAccount, stock)
                .or(() -> holdingRepository.findByAppUserAndStock(investmentAccount.getAppUser(), stock))
                .orElse(null);
    }

    @Transactional
    public Holding saveHolding(Holding holding) {
        return holdingRepository.save(holding);
    }

    @Transactional
    public void deleteHolding(Holding holding) {
        holdingRepository.delete(holding);
    }

    @Transactional
    public Holding applyExecutedBuy(AppUser appUser, Stock stock, long quantity, long price) {
        InvestmentAccount investmentAccount = investmentAccountService.getDefaultInvestmentAccount(appUser);
        Holding holding = getHolding(investmentAccount, stock);
        if (holding == null) {
            holding = Holding.builder()
                    .appUser(appUser)
                    .investmentAccount(investmentAccount)
                    .stock(stock)
                    .quantity(0L)
                    .averagePrice(0L)
                    .build();
        }

        if (holding.getInvestmentAccount() == null) {
            holding.setInvestmentAccount(investmentAccount);
        }

        long previousAmount = holding.getAveragePrice() * holding.getQuantity();
        long newAmount = price * quantity;
        long totalQuantity = holding.getQuantity() + quantity;
        long averagePrice = totalQuantity == 0L ? 0L : (previousAmount + newAmount) / totalQuantity;

        holding.setQuantity(totalQuantity);
        holding.setAveragePrice(averagePrice);
        return saveHolding(holding);
    }

    @Transactional
    public void applyExecutedSell(AppUser appUser, Stock stock, long quantity) {
        InvestmentAccount investmentAccount = investmentAccountService.getDefaultInvestmentAccount(appUser);
        Holding holding = getHolding(investmentAccount, stock);
        if (holding == null || holding.getQuantity() < quantity) {
            throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "Not enough holding quantity for sell order.");
        }

        long remainingQuantity = holding.getQuantity() - quantity;
        if (remainingQuantity == 0L) {
            deleteHolding(holding);
            return;
        }

        holding.setQuantity(remainingQuantity);
        saveHolding(holding);
    }

    private PortfolioSummaryResponse buildPortfolioSummary(InvestmentAccount investmentAccount) {
        List<HoldingResponse> holdings = getHoldingResponses(investmentAccount);
        long totalEvaluationAmount = holdings.stream().mapToLong(HoldingResponse::getEvaluationAmount).sum();
        long totalPurchaseAmount = holdings.stream().mapToLong(HoldingResponse::getPurchaseAmount).sum();
        long totalProfitLoss = holdings.stream().mapToLong(HoldingResponse::getProfitLoss).sum();
        double totalProfitRate = totalPurchaseAmount == 0L ? 0.0 : (totalProfitLoss * 100.0) / totalPurchaseAmount;
        long availableCash = investmentAccount.getCashBalance();

        return PortfolioSummaryResponse.builder()
                .holdingCount(holdings.size())
                .availableCash(availableCash)
                .orderableCash(availableCash)
                .totalEvaluationAmount(totalEvaluationAmount)
                .totalPurchaseAmount(totalPurchaseAmount)
                .totalAssetAmount(totalEvaluationAmount + availableCash)
                .totalProfitLoss(totalProfitLoss)
                .totalProfitRate(totalProfitRate)
                .build();
    }

    private PortfolioDashboardResponse buildPortfolioDashboard(InvestmentAccount investmentAccount, boolean includeGroupPortfolios) {
        List<HoldingResponse> holdings = getHoldingResponses(investmentAccount);
        PortfolioSummaryResponse summary = buildPortfolioSummary(investmentAccount);

        long stockAmount = summary.getTotalEvaluationAmount();
        long cashAmount = summary.getAvailableCash();
        long etfAmount = holdings.stream()
                .filter(holding -> holding.getStockName().toUpperCase().contains("ETF"))
                .mapToLong(HoldingResponse::getEvaluationAmount)
                .sum();
        long totalAssetAmount = Math.max(summary.getTotalAssetAmount(), 1L);

        List<PortfolioDashboardResponse.PortfolioAllocationItem> allocations = List.of(
                toAllocation("STOCK", stockAmount, totalAssetAmount),
                toAllocation("CASH", cashAmount, totalAssetAmount),
                toAllocation("ETF", etfAmount, totalAssetAmount)
        );

        List<PortfolioDashboardResponse.PortfolioChartPoint> chartPoints = IntStream.range(0, 3)
                .mapToObj(index -> {
                    long amount = switch (index) {
                        case 0 -> Math.max(0L, summary.getTotalAssetAmount() - (summary.getTotalAssetAmount() / 25));
                        case 1 -> Math.max(0L, summary.getTotalAssetAmount() - (summary.getTotalAssetAmount() / 40));
                        default -> summary.getTotalAssetAmount();
                    };
                    double profitRate = switch (index) {
                        case 0 -> summary.getTotalProfitRate() - 0.8;
                        case 1 -> summary.getTotalProfitRate() - 0.3;
                        default -> summary.getTotalProfitRate();
                    };
                    String label = switch (index) {
                        case 0 -> "1D";
                        case 1 -> "1W";
                        default -> "1M";
                    };
                    return PortfolioDashboardResponse.PortfolioChartPoint.builder()
                            .label(label)
                            .assetAmount(amount)
                            .profitRate(profitRate)
                            .build();
                })
                .toList();

        List<PortfolioDashboardResponse.DashboardHoldingItem> topHoldings = holdings.stream()
                .sorted((left, right) -> Long.compare(right.getEvaluationAmount(), left.getEvaluationAmount()))
                .limit(4)
                .map(holding -> PortfolioDashboardResponse.DashboardHoldingItem.builder()
                        .stockCode(holding.getStockCode())
                        .stockName(holding.getStockName())
                        .quantity(holding.getQuantity())
                        .evaluationAmount(holding.getEvaluationAmount())
                        .profitRate(holding.getProfitRate())
                        .changeDirection(holding.getChangeDirection())
                        .build())
                .toList();

        List<PortfolioDashboardResponse.GroupPortfolioCard> groupPortfolios = List.of();
        if (includeGroupPortfolios) {
            String userKey = financeLinkService.getOrProvisionUserKey(investmentAccount.getAppUser());
            groupPortfolios = groupMemberRepository.findByUserKey(userKey).stream()
                    .map(groupMember -> groupMember.getGroup())
                    .filter(group -> group.getStatus() != GroupStatus.DISSOLVED)
                    .map(this::toGroupCard)
                    .toList();
        }

        return PortfolioDashboardResponse.builder()
                .summary(summary)
                .chartPoints(chartPoints)
                .allocations(allocations)
                .topHoldings(topHoldings)
                .groupPortfolios(groupPortfolios)
                .build();
    }

    private List<Holding> getUserHoldings(InvestmentAccount investmentAccount) {
        List<Holding> holdings = holdingRepository.findAllByInvestmentAccountOrderByUpdatedAtDesc(investmentAccount);
        if (holdings.isEmpty()) {
            holdings = holdingRepository.findAllByAppUserOrderByUpdatedAtDesc(investmentAccount.getAppUser());
        }
        return holdings.stream()
                .filter(holding -> holding.getQuantity() > 0)
                .toList();
    }

    private List<HoldingResponse> getHoldingResponses(InvestmentAccount investmentAccount) {
        List<Holding> holdings = getUserHoldings(investmentAccount);
        Map<String, StockPriceResponse> prices = stockMarketDataService.getCurrentPrices(
                holdings.stream().map(Holding::getStock).toList()
        );

        return holdings.stream()
                .map(holding -> toResponse(holding, prices))
                .toList();
    }

    private HoldingResponse toResponse(Holding holding, Map<String, StockPriceResponse> prices) {
        StockPriceResponse priceResponse = prices.getOrDefault(
                holding.getStock().getCode(),
                stockMarketDataService.getCurrentPrice(holding.getStock())
        );
        return HoldingResponse.from(holding, priceResponse);
    }

    private PortfolioDashboardResponse.PortfolioAllocationItem toAllocation(String label, long amount, long totalAssetAmount) {
        double percent = totalAssetAmount == 0L ? 0.0 : (amount * 100.0) / totalAssetAmount;
        return PortfolioDashboardResponse.PortfolioAllocationItem.builder()
                .label(label)
                .amount(amount)
                .percent(percent)
                .build();
    }

    private PortfolioDashboardResponse.GroupPortfolioCard toGroupCard(Group group) {
        return PortfolioDashboardResponse.GroupPortfolioCard.builder()
                .groupId(group.getId())
                .groupName(group.getGroupName())
                .stockAccountNumber(group.getStockAccountNumber())
                .cashBalance(group.getCashBalance())
                .memberCount((int) groupMemberRepository.countByGroup(group))
                .status(group.getStatus().name())
                .build();
    }

    private InvestmentAccount getPublicInvestmentAccount(Long appUserId, boolean requirePublicProfile) {
        AppUser targetUser = appUserRepository.findById(appUserId)
                .orElseThrow(() -> new NotFoundException("User was not found."));
        if (requirePublicProfile && !targetUser.isProfilePublic()) {
            throw BusinessException.of(ErrorCode.ACCESS_DENIED, "포트폴리오가 비공개 상태입니다.");
        }
        return investmentAccountService.findDefaultInvestmentAccount(targetUser)
                .orElseThrow(() -> new NotFoundException("Investment account was not found."));
    }
}
