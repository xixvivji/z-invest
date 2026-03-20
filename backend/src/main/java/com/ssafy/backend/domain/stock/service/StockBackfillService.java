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
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class StockBackfillService {
    private static final MarketType SERVICE_MARKET = MarketType.KOSPI;
    private static final int DAILY_BACKFILL_LIMIT = 600;
    private static final int MINUTE_BACKFILL_LIMIT = 390 * 30;

    private final StockRepository stockRepository;
    private final StockDailyCandleRepository stockDailyCandleRepository;
    private final StockMinuteCandleRepository stockMinuteCandleRepository;
    private final KisStockClient kisStockClient;

    @Transactional
    public StockBackfillResponse backfillDaily(String stockCode, int count) {
        int requestedCount = Math.max(1, Math.min(count, DAILY_BACKFILL_LIMIT));
        List<Stock> stocks = resolveStocks(stockCode);
        int savedCount = 0;
        for (Stock stock : stocks) {
            StockChartResponse chart = kisStockClient.getChart(stock, ChartInterval.DAILY, requestedCount);
            savedCount += saveDailyCandles(stock, chart.getCandles());
        }

        return StockBackfillResponse.builder()
                .market(SERVICE_MARKET.name())
                .interval(ChartInterval.DAILY.name())
                .requestedStockCode(StringUtils.hasText(stockCode) ? stockCode.trim() : null)
                .stockCount(stocks.size())
                .requestedCount(requestedCount)
                .savedCount(savedCount)
                .executedAt(LocalDateTime.now())
                .build();
    }

    @Transactional
    public StockBackfillResponse backfillMinute(String stockCode, int count) {
        int requestedCount = Math.max(1, Math.min(count, MINUTE_BACKFILL_LIMIT));
        List<Stock> stocks = resolveStocks(stockCode);
        int savedCount = 0;
        for (Stock stock : stocks) {
            StockChartResponse chart = kisStockClient.getChart(stock, ChartInterval.ONE_MINUTE, requestedCount);
            savedCount += saveMinuteCandles(stock, chart.getCandles());
        }

        return StockBackfillResponse.builder()
                .market(SERVICE_MARKET.name())
                .interval(ChartInterval.ONE_MINUTE.name())
                .requestedStockCode(StringUtils.hasText(stockCode) ? stockCode.trim() : null)
                .stockCount(stocks.size())
                .requestedCount(requestedCount)
                .savedCount(savedCount)
                .executedAt(LocalDateTime.now())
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
                saveTargets.add(StockDailyCandle.builder()
                        .stock(stock)
                        .tradeDate(tradeDate)
                        .openPrice(candle.getOpenPrice())
                        .highPrice(candle.getHighPrice())
                        .lowPrice(candle.getLowPrice())
                        .closePrice(candle.getClosePrice())
                        .volume(candle.getVolume())
                        .build());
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
                saveTargets.add(StockMinuteCandle.builder()
                        .stock(stock)
                        .candleTime(candleTime)
                        .openPrice(candle.getOpenPrice())
                        .highPrice(candle.getHighPrice())
                        .lowPrice(candle.getLowPrice())
                        .closePrice(candle.getClosePrice())
                        .volume(candle.getVolume())
                        .build());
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
}
