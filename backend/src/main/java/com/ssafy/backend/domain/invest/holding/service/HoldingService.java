package com.ssafy.backend.domain.invest.holding.service;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.entity.enums.AccountType;
import com.ssafy.backend.domain.account.repository.AccountRepository;
import com.ssafy.backend.domain.account.service.DemandDepositService;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.auth.service.FinanceLinkService;
import com.ssafy.backend.domain.invest.holding.dto.HoldingResponse;
import com.ssafy.backend.domain.invest.holding.dto.PortfolioSummaryResponse;
import com.ssafy.backend.domain.invest.holding.entity.Holding;
import com.ssafy.backend.domain.invest.holding.repository.HoldingRepository;
import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccount;
import com.ssafy.backend.domain.invest.stockaccount.service.StockAccountService;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.service.StockMarketDataService;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class HoldingService {

    private final HoldingRepository holdingRepository;
    private final AppUserResolver appUserResolver;
    private final StockAccountService stockAccountService;
    private final StockMarketDataService stockMarketDataService;
    private final FinanceLinkService financeLinkService;
    private final AccountRepository accountRepository;
    private final DemandDepositService demandDepositService;

    @Transactional
    public List<HoldingResponse> getHoldings(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        StockAccount stockAccount = stockAccountService.ensurePersonalStockAccount(appUser);
        List<Holding> holdings = getAccountHoldings(appUser, stockAccount);

        Map<String, StockPriceResponse> prices = stockMarketDataService.getCurrentPrices(
                holdings.stream().map(Holding::getStock).toList()
        );

        return holdings.stream()
                .map(holding -> toResponse(holding, prices))
                .toList();
    }

    @Transactional
    public PortfolioSummaryResponse getPortfolioSummary(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        List<HoldingResponse> holdings = getHoldings(userId);
        long totalEvaluationAmount = holdings.stream().mapToLong(HoldingResponse::getEvaluationAmount).sum();
        long totalPurchaseAmount = holdings.stream().mapToLong(HoldingResponse::getPurchaseAmount).sum();
        long totalProfitLoss = holdings.stream().mapToLong(HoldingResponse::getProfitLoss).sum();
        double totalProfitRate = totalPurchaseAmount == 0L ? 0.0 : (totalProfitLoss * 100.0) / totalPurchaseAmount;
        long availableCash = getAvailableCash(appUser);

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

    @Transactional(readOnly = true)
    public Holding getHolding(AppUser appUser, StockAccount stockAccount, Stock stock) {
        Holding accountHolding = holdingRepository.findByStockAccountAndStock(stockAccount, stock).orElse(null);
        if (accountHolding != null) {
            return accountHolding;
        }

        Holding legacyHolding = holdingRepository.findByAppUserAndStock(appUser, stock).orElse(null);
        if (legacyHolding != null && legacyHolding.getStockAccount() == null) {
            legacyHolding.setStockAccount(stockAccount);
            return holdingRepository.save(legacyHolding);
        }
        return legacyHolding;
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
    public Holding applyExecutedBuy(AppUser appUser, StockAccount stockAccount, Stock stock, long quantity, long price) {
        Holding holding = getHolding(appUser, stockAccount, stock);
        if (holding == null) {
            holding = Holding.builder()
                    .appUser(appUser)
                    .stockAccount(stockAccount)
                    .stock(stock)
                    .quantity(0L)
                    .averagePrice(0L)
                    .build();
        }

        long previousAmount = holding.getAveragePrice() * holding.getQuantity();
        long newAmount = price * quantity;
        long totalQuantity = holding.getQuantity() + quantity;
        long averagePrice = totalQuantity == 0L ? 0L : (previousAmount + newAmount) / totalQuantity;

        holding.setAppUser(appUser);
        holding.setStockAccount(stockAccount);
        holding.setQuantity(totalQuantity);
        holding.setAveragePrice(averagePrice);
        return saveHolding(holding);
    }

    @Transactional
    public void applyExecutedSell(AppUser appUser, StockAccount stockAccount, Stock stock, long quantity) {
        Holding holding = getHolding(appUser, stockAccount, stock);
        if (holding == null || holding.getQuantity() < quantity) {
            throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "Not enough holding quantity for sell order.");
        }

        long remainingQuantity = holding.getQuantity() - quantity;
        if (remainingQuantity == 0L) {
            deleteHolding(holding);
            return;
        }

        holding.setStockAccount(stockAccount);
        holding.setQuantity(remainingQuantity);
        saveHolding(holding);
    }

    private List<Holding> getAccountHoldings(AppUser appUser, StockAccount stockAccount) {
        List<Holding> holdings = holdingRepository.findAllByStockAccountOrderByUpdatedAtDesc(stockAccount)
                .stream()
                .filter(holding -> holding.getQuantity() > 0)
                .toList();

        if (!holdings.isEmpty()) {
            return holdings;
        }

        List<Holding> legacyHoldings = holdingRepository.findAllByAppUserOrderByUpdatedAtDesc(appUser)
                .stream()
                .filter(holding -> holding.getQuantity() > 0)
                .toList();
        if (!legacyHoldings.isEmpty()) {
            legacyHoldings.stream()
                    .filter(holding -> holding.getStockAccount() == null)
                    .forEach(holding -> holding.setStockAccount(stockAccount));
            holdingRepository.saveAll(legacyHoldings);
        }
        return legacyHoldings;
    }

    private HoldingResponse toResponse(Holding holding, Map<String, StockPriceResponse> prices) {
        StockPriceResponse priceResponse = prices.getOrDefault(
                holding.getStock().getCode(),
                stockMarketDataService.getCurrentPrice(holding.getStock())
        );
        return HoldingResponse.from(holding, priceResponse);
    }

    @SuppressWarnings("unchecked")
    private long getAvailableCash(AppUser appUser) {
        try {
            String userKey = financeLinkService.getOrProvisionUserKey(appUser);
            Account account = accountRepository.findByUserKeyAndAccountType(userKey, AccountType.PERSONAL).orElse(null);
            if (account == null) {
                return 0L;
            }

            Map<String, Object> response = demandDepositService.getBalance(userKey, account.getAccountNo());
            Object recObj = response.get("REC");
            if (recObj instanceof Map<?, ?> rec) {
                Object balance = rec.get("accountBalance");
                if (balance != null) {
                    return Long.parseLong(balance.toString());
                }
            }
        } catch (Exception ignored) {
            // Keep portfolio summary available even when finance balance lookup fails.
        }
        return 0L;
    }
}
