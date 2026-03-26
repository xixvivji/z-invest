package com.ssafy.backend.domain.stock.service;

import com.ssafy.backend.domain.stock.dto.ChartInterval;
import com.ssafy.backend.domain.stock.dto.StockBackfillResponse;
import com.ssafy.backend.domain.stock.dto.StockCandleResponse;
import com.ssafy.backend.domain.stock.dto.StockChartResponse;
import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.entity.StockDailyCandle;
import com.ssafy.backend.domain.stock.entity.StockMinuteCandle;
import com.ssafy.backend.domain.stock.kis.KisStockClient;
import com.ssafy.backend.domain.stock.repository.StockDailyCandleRepository;
import com.ssafy.backend.domain.stock.repository.StockMinuteCandleRepository;
import com.ssafy.backend.domain.stock.repository.StockRepository;
import com.ssafy.backend.global.exception.NotFoundException;
import com.ssafy.backend.global.exception.ServiceUnavailableException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
@Slf4j
public class StockBackfillService {
    private static final MarketType SERVICE_MARKET = MarketType.KOSPI;
    private static final int DAILY_BACKFILL_LIMIT = 600;
    private static final int MINUTE_BACKFILL_LIMIT = 390 * 30;
    private static final int DEFAULT_ADMIN_BATCH_SIZE = 20;
    private static final long DEFAULT_DAILY_DELAY_MILLIS = 250L;
    private static final long DEFAULT_MINUTE_DELAY_MILLIS = 400L;
    private static final int MAX_RETRY_COUNT = 2;

    private final StockRepository stockRepository;
    private final StockDailyCandleRepository stockDailyCandleRepository;
    private final StockMinuteCandleRepository stockMinuteCandleRepository;
    private final KisStockClient kisStockClient;

    @Transactional
    public StockBackfillResponse backfillDaily(String stockCode, int count) {
        return backfillDaily(stockCode, count, null, Integer.MAX_VALUE, 0L);
    }

    @Transactional
    public StockBackfillResponse backfillDaily(
            String stockCode,
            int count,
            String cursor,
            Integer stockLimit,
            Long delayMillis
    ) {
        int requestedCount = Math.max(1, Math.min(count, DAILY_BACKFILL_LIMIT));
        int safeStockLimit = normalizeStockLimit(stockCode, stockLimit);
        long safeDelayMillis = normalizeDelayMillis(delayMillis, DEFAULT_DAILY_DELAY_MILLIS);
        List<Stock> stocks = resolveStocks(stockCode, cursor, safeStockLimit);
        int savedCount = 0;

        for (int index = 0; index < stocks.size(); index++) {
            Stock stock = stocks.get(index);
            StockChartResponse chart = withRetry(() ->
                    kisStockClient.getChart(stock, ChartInterval.DAILY, requestedCount));
            savedCount += saveDailyCandles(stock, chart.getCandles());
            sleepBetweenStocks(index, stocks.size(), safeDelayMillis);
        }

        String nextStockCode = stocks.isEmpty() ? normalizeCursor(cursor) : stocks.get(stocks.size() - 1).getCode();
        boolean hasMore = !StringUtils.hasText(stockCode)
                && !stocks.isEmpty()
                && hasMoreStocks(nextStockCode);

        return StockBackfillResponse.builder()
                .market(SERVICE_MARKET.name())
                .interval(ChartInterval.DAILY.name())
                .requestedStockCode(StringUtils.hasText(stockCode) ? stockCode.trim() : null)
                .stockCount(stocks.size())
                .requestedCount(requestedCount)
                .savedCount(savedCount)
                .processedStockCount(stocks.size())
                .nextStockCode(nextStockCode)
                .hasMore(hasMore)
                .executedAt(LocalDateTime.now())
                .build();
    }

    @Transactional
    public StockBackfillResponse backfillMinute(String stockCode, int count) {
        return backfillMinute(stockCode, count, null, Integer.MAX_VALUE, 0L);
    }

    @Transactional
    public StockBackfillResponse backfillMinute(
            String stockCode,
            int count,
            String cursor,
            Integer stockLimit,
            Long delayMillis
    ) {
        int requestedCount = Math.max(1, Math.min(count, MINUTE_BACKFILL_LIMIT));
        int safeStockLimit = normalizeStockLimit(stockCode, stockLimit);
        long safeDelayMillis = normalizeDelayMillis(delayMillis, DEFAULT_MINUTE_DELAY_MILLIS);
        List<Stock> stocks = resolveStocks(stockCode, cursor, safeStockLimit);
        int savedCount = 0;

        for (int index = 0; index < stocks.size(); index++) {
            Stock stock = stocks.get(index);
            StockChartResponse chart = withRetry(() ->
                    kisStockClient.getChart(stock, ChartInterval.ONE_MINUTE, requestedCount));
            savedCount += saveMinuteCandles(stock, chart.getCandles());
            sleepBetweenStocks(index, stocks.size(), safeDelayMillis);
        }

        String nextStockCode = stocks.isEmpty() ? normalizeCursor(cursor) : stocks.get(stocks.size() - 1).getCode();
        boolean hasMore = !StringUtils.hasText(stockCode)
                && !stocks.isEmpty()
                && hasMoreStocks(nextStockCode);

        return StockBackfillResponse.builder()
                .market(SERVICE_MARKET.name())
                .interval(ChartInterval.ONE_MINUTE.name())
                .requestedStockCode(StringUtils.hasText(stockCode) ? stockCode.trim() : null)
                .stockCount(stocks.size())
                .requestedCount(requestedCount)
                .savedCount(savedCount)
                .processedStockCount(stocks.size())
                .nextStockCode(nextStockCode)
                .hasMore(hasMore)
                .executedAt(LocalDateTime.now())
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

    private int normalizeStockLimit(String stockCode, Integer stockLimit) {
        if (StringUtils.hasText(stockCode)) {
            return 1;
        }
        if (stockLimit == null || stockLimit <= 0) {
            return DEFAULT_ADMIN_BATCH_SIZE;
        }
        return stockLimit;
    }

    private long normalizeDelayMillis(Long delayMillis, long defaultValue) {
        if (delayMillis == null || delayMillis < 0L) {
            return defaultValue;
        }
        return delayMillis;
    }

    private void sleepBetweenStocks(int index, int total, long delayMillis) {
        if (delayMillis <= 0L || index >= total - 1) {
            return;
        }

        try {
            Thread.sleep(delayMillis);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Stock backfill was interrupted.", exception);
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
                log.warn("Retrying stock batch request after rate limit: attempt={}, wait={}ms, message={}",
                        attempt + 1, backoffMillis, exception.getMessage());
                try {
                    Thread.sleep(backoffMillis);
                } catch (InterruptedException interruptedException) {
                    Thread.currentThread().interrupt();
                    throw new IllegalStateException("Stock backfill retry was interrupted.", interruptedException);
                }
            }
        }

        throw lastException == null
                ? new ServiceUnavailableException("Stock backfill request failed.")
                : lastException;
    }

    private boolean shouldRetry(ServiceUnavailableException exception) {
        String message = exception.getMessage();
        if (!StringUtils.hasText(message)) {
            return false;
        }
        return message.contains("EGW00201") || message.contains("초당 거래건수를 초과");
    }

    private int saveDailyCandles(Stock stock, List<StockCandleResponse> candles) {
        if (candles.isEmpty()) {
            return 0;
        }

        LocalDate from = candles.get(0).getTimestamp().toLocalDate();
        LocalDate to = candles.get(candles.size() - 1).getTimestamp().toLocalDate();
        Map<LocalDate, StockDailyCandle> existingMap = new HashMap<>();
        for (StockDailyCandle existing : stockDailyCandleRepository.findByStockAndTradeDateBetween(stock, from, to)) {
            existingMap.put(existing.getTradeDate(), existing);
        }

        List<StockDailyCandle> saveTargets = new ArrayList<>();
        for (StockCandleResponse candle : candles) {
            LocalDate tradeDate = candle.getTimestamp().toLocalDate();
            StockDailyCandle existing = existingMap.get(tradeDate);
            if (existing == null) {
                StockDailyCandle created = StockDailyCandle.builder()
                        .stock(stock)
                        .tradeDate(tradeDate)
                        .openPrice(candle.getOpenPrice())
                        .highPrice(candle.getHighPrice())
                        .lowPrice(candle.getLowPrice())
                        .closePrice(candle.getClosePrice())
                        .volume(candle.getVolume())
                        .build();
                saveTargets.add(created);
                existingMap.put(tradeDate, created);
                continue;
            }
            existing.setOpenPrice(candle.getOpenPrice());
            existing.setHighPrice(candle.getHighPrice());
            existing.setLowPrice(candle.getLowPrice());
            existing.setClosePrice(candle.getClosePrice());
            existing.setVolume(candle.getVolume());
            saveTargets.add(existing);
        }

        stockDailyCandleRepository.saveAll(saveTargets);
        return saveTargets.size();
    }

    private int saveMinuteCandles(Stock stock, List<StockCandleResponse> candles) {
        if (candles.isEmpty()) {
            return 0;
        }

        LocalDateTime from = candles.get(0).getTimestamp();
        LocalDateTime to = candles.get(candles.size() - 1).getTimestamp();
        Map<LocalDateTime, StockMinuteCandle> existingMap = new HashMap<>();
        for (StockMinuteCandle existing : stockMinuteCandleRepository.findByStockAndCandleTimeBetween(stock, from, to)) {
            existingMap.put(existing.getCandleTime(), existing);
        }

        List<StockMinuteCandle> saveTargets = new ArrayList<>();
        for (StockCandleResponse candle : candles) {
            LocalDateTime candleTime = candle.getTimestamp();
            StockMinuteCandle existing = existingMap.get(candleTime);
            if (existing == null) {
                StockMinuteCandle created = StockMinuteCandle.builder()
                        .stock(stock)
                        .candleTime(candleTime)
                        .openPrice(candle.getOpenPrice())
                        .highPrice(candle.getHighPrice())
                        .lowPrice(candle.getLowPrice())
                        .closePrice(candle.getClosePrice())
                        .volume(candle.getVolume())
                        .build();
                saveTargets.add(created);
                existingMap.put(candleTime, created);
                continue;
            }
            existing.setOpenPrice(candle.getOpenPrice());
            existing.setHighPrice(candle.getHighPrice());
            existing.setLowPrice(candle.getLowPrice());
            existing.setClosePrice(candle.getClosePrice());
            existing.setVolume(candle.getVolume());
            saveTargets.add(existing);
        }

        stockMinuteCandleRepository.saveAll(saveTargets);
        return saveTargets.size();
    }

    @FunctionalInterface
    private interface StockSupplier<T> {
        T get();
    }
}
