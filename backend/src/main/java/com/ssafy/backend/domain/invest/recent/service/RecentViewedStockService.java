package com.ssafy.backend.domain.invest.recent.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.invest.recent.dto.RecentViewedStockResponse;
import com.ssafy.backend.domain.invest.recent.entity.RecentViewedStock;
import com.ssafy.backend.domain.invest.recent.repository.RecentViewedStockRepository;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.repository.StockRepository;
import com.ssafy.backend.domain.stock.service.StockMarketDataService;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.exception.NotFoundException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class RecentViewedStockService {
    private static final MarketType SERVICE_MARKET = MarketType.KOSPI;
    private static final int RECENT_LIMIT = 20;

    private final RecentViewedStockRepository recentViewedStockRepository;
    private final AppUserResolver appUserResolver;
    private final StockRepository stockRepository;
    private final StockMarketDataService stockMarketDataService;

    @Transactional
    public void saveRecentView(String userId, String stockCode) {
        AppUser appUser = appUserResolver.resolve(userId);
        Stock stock = getStock(stockCode);

        RecentViewedStock recentViewedStock = recentViewedStockRepository.findByAppUserAndStock(appUser, stock)
                .orElseGet(() -> RecentViewedStock.builder()
                        .appUser(appUser)
                        .stock(stock)
                        .build());

        recentViewedStock.setLastViewedAt(LocalDateTime.now());
        recentViewedStock.setViewCount(recentViewedStock.getViewCount() + 1L);
        recentViewedStockRepository.save(recentViewedStock);
    }

    @Transactional(readOnly = true)
    public List<RecentViewedStockResponse> getRecentViews(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        List<RecentViewedStock> recentViews = recentViewedStockRepository.findAllByAppUserOrderByLastViewedAtDesc(
                appUser,
                PageRequest.of(0, RECENT_LIMIT)
        );
        Map<String, StockPriceResponse> prices = stockMarketDataService.getCurrentPrices(
                recentViews.stream().map(RecentViewedStock::getStock).toList()
        );
        return recentViews.stream()
                .map(recentViewedStock -> RecentViewedStockResponse.from(
                        recentViewedStock,
                        prices.getOrDefault(
                                recentViewedStock.getStock().getCode(),
                                stockMarketDataService.getCurrentPrice(recentViewedStock.getStock())
                        )
                ))
                .toList();
    }

    private Stock getStock(String stockCode) {
        String normalizedCode = stockCode == null ? "" : stockCode.trim();
        if (!StringUtils.hasText(normalizedCode)) {
            throw BusinessException.of(ErrorCode.INVALID_INPUT_VALUE, "Stock code must not be blank.");
        }
        return stockRepository.findByCodeAndMarketAndActiveTrue(normalizedCode, SERVICE_MARKET)
                .orElseThrow(() -> new NotFoundException("KOSPI stock not found."));
    }
}
