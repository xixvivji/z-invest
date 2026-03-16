package com.ssafy.backend.domain.invest.holding.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.invest.holding.dto.HoldingResponse;
import com.ssafy.backend.domain.invest.holding.dto.PortfolioSummaryResponse;
import com.ssafy.backend.domain.invest.holding.entity.Holding;
import com.ssafy.backend.domain.invest.holding.repository.HoldingRepository;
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
    private final StockMarketDataService stockMarketDataService;

    @Transactional(readOnly = true)
    public List<HoldingResponse> getHoldings(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        List<Holding> holdings = holdingRepository.findAllByAppUserOrderByUpdatedAtDesc(appUser)
                .stream()
                .filter(holding -> holding.getQuantity() > 0)
                .toList();

        Map<String, StockPriceResponse> prices = stockMarketDataService.getCurrentPrices(
                holdings.stream().map(Holding::getStock).toList()
        );

        return holdings.stream()
                .map(holding -> toResponse(holding, prices))
                .toList();
    }

    @Transactional(readOnly = true)
    public PortfolioSummaryResponse getPortfolioSummary(String userId) {
        List<HoldingResponse> holdings = getHoldings(userId);
        long totalEvaluationAmount = holdings.stream().mapToLong(HoldingResponse::getEvaluationAmount).sum();
        long totalPurchaseAmount = holdings.stream().mapToLong(HoldingResponse::getPurchaseAmount).sum();
        long totalProfitLoss = totalEvaluationAmount - totalPurchaseAmount;
        double totalProfitRate = totalPurchaseAmount == 0L ? 0.0 : (totalProfitLoss * 100.0) / totalPurchaseAmount;

        return PortfolioSummaryResponse.builder()
                .holdingCount(holdings.size())
                .totalEvaluationAmount(totalEvaluationAmount)
                .totalPurchaseAmount(totalPurchaseAmount)
                .totalProfitLoss(totalProfitLoss)
                .totalProfitRate(totalProfitRate)
                .build();
    }

    @Transactional(readOnly = true)
    public Holding getHolding(AppUser appUser, Stock stock) {
        return holdingRepository.findByAppUserAndStock(appUser, stock).orElse(null);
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
        Holding holding = getHolding(appUser, stock);
        if (holding == null) {
            holding = Holding.builder()
                    .appUser(appUser)
                    .stock(stock)
                    .quantity(0L)
                    .averagePrice(0L)
                    .build();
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
        Holding holding = getHolding(appUser, stock);
        if (holding == null || holding.getQuantity() < quantity) {
            throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "Not enough holdings to sell.");
        }

        long remainingQuantity = holding.getQuantity() - quantity;
        if (remainingQuantity == 0L) {
            deleteHolding(holding);
            return;
        }

        holding.setQuantity(remainingQuantity);
        saveHolding(holding);
    }

    private HoldingResponse toResponse(Holding holding, Map<String, StockPriceResponse> prices) {
        StockPriceResponse priceResponse = prices.getOrDefault(
                holding.getStock().getCode(),
                stockMarketDataService.getCurrentPrice(holding.getStock())
        );
        return HoldingResponse.from(holding, priceResponse);
    }
}
