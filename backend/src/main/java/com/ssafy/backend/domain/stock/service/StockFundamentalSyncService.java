package com.ssafy.backend.domain.stock.service;

import com.ssafy.backend.domain.stock.dart.DartFinancialClient;
import com.ssafy.backend.domain.stock.dto.StockFundamentalSyncResponse;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.kis.KisStockClient;
import com.ssafy.backend.domain.stock.repository.StockRepository;
import com.ssafy.backend.global.exception.NotFoundException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class StockFundamentalSyncService {
    private static final MarketType SERVICE_MARKET = MarketType.KOSPI;

    private final StockRepository stockRepository;
    private final KisStockClient kisStockClient;
    private final DartFinancialClient dartFinancialClient;

    @Transactional
    public StockFundamentalSyncResponse sync(String stockCode) {
        List<Stock> stocks = resolveStocks(stockCode);
        List<Stock> saveTargets = new ArrayList<>();
        int fiftyTwoWeekUpdatedCount = 0;
        int operatingProfitMarginUpdatedCount = 0;
        LocalDateTime now = LocalDateTime.now();

        for (Stock stock : stocks) {
            boolean changed = false;

            StockPriceResponse price = kisStockClient.getCurrentPrice(stock);
            if (!equalsNullableLong(stock.getFiftyTwoWeekHighPrice(), price.getFiftyTwoWeekHighPrice())) {
                stock.setFiftyTwoWeekHighPrice(price.getFiftyTwoWeekHighPrice());
                changed = true;
                fiftyTwoWeekUpdatedCount++;
            }
            if (!equalsNullableLong(stock.getFiftyTwoWeekLowPrice(), price.getFiftyTwoWeekLowPrice())) {
                stock.setFiftyTwoWeekLowPrice(price.getFiftyTwoWeekLowPrice());
                changed = true;
                fiftyTwoWeekUpdatedCount++;
            }

            BigDecimal margin = dartFinancialClient.fetchOperatingProfitMargin(stock.getCode()).orElse(null);
            if (margin != null) {
                double rounded = margin.setScale(2, java.math.RoundingMode.HALF_UP).doubleValue();
                if (!equalsNullableDouble(stock.getOperatingProfitMargin(), rounded)) {
                    stock.setOperatingProfitMargin(rounded);
                    changed = true;
                    operatingProfitMarginUpdatedCount++;
                }
            }

            if (changed) {
                stock.setFundamentalsUpdatedAt(now);
                saveTargets.add(stock);
            }
        }

        if (!saveTargets.isEmpty()) {
            stockRepository.saveAll(saveTargets);
        }

        return StockFundamentalSyncResponse.builder()
                .market(SERVICE_MARKET.name())
                .requestedStockCode(StringUtils.hasText(stockCode) ? stockCode.trim() : null)
                .stockCount(stocks.size())
                .fiftyTwoWeekUpdatedCount(fiftyTwoWeekUpdatedCount)
                .operatingProfitMarginUpdatedCount(operatingProfitMarginUpdatedCount)
                .savedCount(saveTargets.size())
                .executedAt(now)
                .build();
    }

    private List<Stock> resolveStocks(String stockCode) {
        if (StringUtils.hasText(stockCode)) {
            Stock stock = stockRepository.findByCodeAndMarketAndActiveTrue(stockCode.trim(), SERVICE_MARKET)
                    .orElseThrow(() -> new NotFoundException("KOSPI 종목을 찾을 수 없습니다."));
            return List.of(stock);
        }
        return stockRepository.findAllByMarketAndActiveTrueOrderByCodeAsc(SERVICE_MARKET);
    }

    private boolean equalsNullableLong(Long left, long right) {
        return left != null && left == right;
    }

    private boolean equalsNullableDouble(Double left, double right) {
        return left != null && Math.abs(left - right) < 0.0001d;
    }
}
