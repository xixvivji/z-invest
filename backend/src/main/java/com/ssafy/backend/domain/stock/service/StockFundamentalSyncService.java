package com.ssafy.backend.domain.stock.service;

import com.ssafy.backend.domain.stock.dart.DartFinancialClient;
import com.ssafy.backend.domain.stock.dto.StockFundamentalSyncResponse;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.kis.KisStockClient;
import com.ssafy.backend.domain.stock.repository.StockRepository;
import com.ssafy.backend.global.exception.NotFoundException;
import com.ssafy.backend.global.exception.ServiceUnavailableException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
@Slf4j
public class StockFundamentalSyncService {
    private static final MarketType SERVICE_MARKET = MarketType.KOSPI;
    private static final int DEFAULT_ADMIN_BATCH_SIZE = 20;
    private static final long DEFAULT_DELAY_MILLIS = 300L;
    private static final int MAX_RETRY_COUNT = 2;

    private final StockRepository stockRepository;
    private final KisStockClient kisStockClient;
    private final DartFinancialClient dartFinancialClient;

    @Transactional
    public StockFundamentalSyncResponse sync(String stockCode) {
        return sync(stockCode, null, Integer.MAX_VALUE, 0L);
    }

    @Transactional
    public StockFundamentalSyncResponse sync(
            String stockCode,
            String cursor,
            Integer stockLimit,
            Long delayMillis
    ) {
        List<Stock> stocks = resolveStocks(stockCode, cursor, normalizeStockLimit(stockCode, stockLimit));
        List<Stock> saveTargets = new ArrayList<>();
        int fiftyTwoWeekUpdatedCount = 0;
        int operatingProfitMarginUpdatedCount = 0;
        LocalDateTime now = LocalDateTime.now();
        long safeDelayMillis = normalizeDelayMillis(delayMillis);

        for (int index = 0; index < stocks.size(); index++) {
            Stock stock = stocks.get(index);
            boolean changed = false;

            StockPriceResponse price = withRetry(() -> kisStockClient.getCurrentPrice(stock));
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
                double rounded = margin.setScale(2, RoundingMode.HALF_UP).doubleValue();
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

            sleepBetweenStocks(index, stocks.size(), safeDelayMillis);
        }

        if (!saveTargets.isEmpty()) {
            stockRepository.saveAll(saveTargets);
        }

        String nextStockCode = stocks.isEmpty() ? normalizeCursor(cursor) : stocks.get(stocks.size() - 1).getCode();
        boolean hasMore = !StringUtils.hasText(stockCode)
                && !stocks.isEmpty()
                && hasMoreStocks(nextStockCode);

        return StockFundamentalSyncResponse.builder()
                .market(SERVICE_MARKET.name())
                .requestedStockCode(StringUtils.hasText(stockCode) ? stockCode.trim() : null)
                .stockCount(stocks.size())
                .fiftyTwoWeekUpdatedCount(fiftyTwoWeekUpdatedCount)
                .operatingProfitMarginUpdatedCount(operatingProfitMarginUpdatedCount)
                .savedCount(saveTargets.size())
                .processedStockCount(stocks.size())
                .nextStockCode(nextStockCode)
                .hasMore(hasMore)
                .executedAt(now)
                .build();
    }

    private List<Stock> resolveStocks(String stockCode, String cursor, int stockLimit) {
        if (StringUtils.hasText(stockCode)) {
            Stock stock = stockRepository.findByCodeAndMarketAndActiveTrue(stockCode.trim(), SERVICE_MARKET)
                    .orElseThrow(() -> new NotFoundException("KOSPI stock was not found."));
            return List.of(stock);
        }

        String normalizedCursor = normalizeCursor(cursor);
        if (!StringUtils.hasText(normalizedCursor)) {
            return stockRepository.findAllByMarketAndActiveTrueOrderByCodeAsc(SERVICE_MARKET).stream()
                    .limit(stockLimit)
                    .toList();
        }

        return stockRepository.findByMarketAndActiveTrueAndCodeGreaterThanOrderByCodeAsc(
                SERVICE_MARKET,
                normalizedCursor,
                PageRequest.of(0, stockLimit)
        );
    }

    private String normalizeCursor(String cursor) {
        return StringUtils.hasText(cursor) ? cursor.trim() : null;
    }

    private int normalizeStockLimit(String stockCode, Integer stockLimit) {
        if (StringUtils.hasText(stockCode)) {
            return 1;
        }
        if (stockLimit == null || stockLimit <= 0) {
            return DEFAULT_ADMIN_BATCH_SIZE;
        }
        return Math.min(stockLimit, DEFAULT_ADMIN_BATCH_SIZE);
    }

    private long normalizeDelayMillis(Long delayMillis) {
        if (delayMillis == null || delayMillis < 0L) {
            return DEFAULT_DELAY_MILLIS;
        }
        return delayMillis;
    }

    private boolean hasMoreStocks(String nextStockCode) {
        if (!StringUtils.hasText(nextStockCode)) {
            return false;
        }
        return !stockRepository.findByMarketAndActiveTrueAndCodeGreaterThanOrderByCodeAsc(
                SERVICE_MARKET,
                nextStockCode,
                PageRequest.of(0, 1)
        ).isEmpty();
    }

    private void sleepBetweenStocks(int index, int total, long delayMillis) {
        if (delayMillis <= 0L || index >= total - 1) {
            return;
        }

        try {
            Thread.sleep(delayMillis);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Stock fundamental sync was interrupted.", exception);
        }
    }

    private <T> T withRetry(StockSupplier<T> supplier) {
        ServiceUnavailableException lastException = null;

        for (int attempt = 0; attempt <= MAX_RETRY_COUNT; attempt++) {
            try {
                return supplier.get();
            } catch (ServiceUnavailableException exception) {
                lastException = exception;
                if (!shouldRetry(exception) || attempt == MAX_RETRY_COUNT) {
                    throw exception;
                }

                long backoffMillis = 800L * (attempt + 1);
                log.warn("Retrying fundamentals request after rate limit: attempt={}, wait={}ms, message={}",
                        attempt + 1, backoffMillis, exception.getMessage());
                try {
                    Thread.sleep(backoffMillis);
                } catch (InterruptedException interruptedException) {
                    Thread.currentThread().interrupt();
                    throw new IllegalStateException("Fundamental sync retry was interrupted.", interruptedException);
                }
            }
        }

        throw lastException == null
                ? new ServiceUnavailableException("Fundamental sync request failed.")
                : lastException;
    }

    private boolean shouldRetry(ServiceUnavailableException exception) {
        String message = exception.getMessage();
        if (!StringUtils.hasText(message)) {
            return false;
        }
        return message.contains("EGW00201") || message.contains("초당 거래건수를 초과");
    }

    private boolean equalsNullableLong(Long left, long right) {
        return left != null && left == right;
    }

    private boolean equalsNullableDouble(Double left, double right) {
        return left != null && Math.abs(left - right) < 0.0001d;
    }

    @FunctionalInterface
    private interface StockSupplier<T> {
        T get();
    }
}
