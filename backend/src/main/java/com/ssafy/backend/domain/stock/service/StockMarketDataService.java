package com.ssafy.backend.domain.stock.service;

import com.ssafy.backend.domain.stock.dto.ChartInterval;
import com.ssafy.backend.domain.stock.dto.StockCandleResponse;
import com.ssafy.backend.domain.stock.dto.StockChartResponse;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.entity.StockDailyCandle;
import com.ssafy.backend.domain.stock.entity.StockMinuteCandle;
import com.ssafy.backend.domain.stock.kis.KisStockClient;
import com.ssafy.backend.domain.stock.repository.StockDailyCandleRepository;
import com.ssafy.backend.domain.stock.repository.StockMinuteCandleRepository;
import com.ssafy.backend.domain.stock.support.StockChartAggregation;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class StockMarketDataService {
    private static final long PRICE_CACHE_TTL_MILLIS = 3_000L;

    private final KisStockClient kisStockClient;
    private final StockDailyCandleRepository stockDailyCandleRepository;
    private final StockMinuteCandleRepository stockMinuteCandleRepository;
    private final Map<String, CachedPrice> priceCache = new ConcurrentHashMap<>();

    public StockPriceResponse getCurrentPrice(Stock stock) {
        long now = System.currentTimeMillis();
        CachedPrice cachedPrice = priceCache.get(stock.getCode());
        if (cachedPrice != null && cachedPrice.expiresAt() > now) {
            return cachedPrice.response();
        }

        StockPriceResponse response = kisStockClient.getCurrentPrice(stock);
        priceCache.put(stock.getCode(), new CachedPrice(response, now + PRICE_CACHE_TTL_MILLIS));
        return response;
    }

    public Map<String, StockPriceResponse> getCurrentPrices(List<Stock> stocks) {
        Map<String, StockPriceResponse> prices = new LinkedHashMap<>();
        for (Stock stock : stocks) {
            prices.putIfAbsent(stock.getCode(), getCurrentPrice(stock));
        }
        return prices;
    }

    public StockChartResponse getChart(Stock stock, ChartInterval interval, int count) {
        int safeCount = Math.max(1, count);
        List<StockCandleResponse> storedCandles = readStoredCandles(stock, interval, safeCount);

        if (!storedCandles.isEmpty()) {
            return StockChartResponse.builder()
                    .code(stock.getCode())
                    .name(stock.getName())
                    .market(stock.getMarket().name())
                    .interval(interval)
                    .requestedCount(safeCount)
                    .candleCount(storedCandles.size())
                    .source("DB")
                    .firstCandleAt(storedCandles.get(0).getTimestamp().toString())
                    .lastCandleAt(storedCandles.get(storedCandles.size() - 1).getTimestamp().toString())
                    .candles(storedCandles)
                    .build();
        }

        return kisStockClient.getChart(stock, interval, safeCount);
    }

    private List<StockCandleResponse> readStoredCandles(Stock stock, ChartInterval interval, int count) {
        return switch (interval) {
            case ONE_MINUTE -> trimToCount(readMinuteCandles(stock, count), count);
            case FIVE_MINUTE, FIFTEEN_MINUTE -> trimToCount(
                    StockChartAggregation.aggregate(
                            readMinuteCandles(stock, estimateMinuteReadCount(interval, count)),
                            interval
                    ),
                    count
            );
            case DAILY -> trimToCount(readDailyCandles(stock, count), count);
            case WEEKLY, MONTHLY -> trimToCount(
                    StockChartAggregation.aggregate(
                            readDailyCandles(stock, estimateDailyReadCount(interval, count)),
                            interval
                    ),
                    count
            );
        };
    }

    private List<StockCandleResponse> readDailyCandles(Stock stock, int count) {
        List<StockCandleResponse> candles = stockDailyCandleRepository.findByStockOrderByTradeDateDesc(stock, PageRequest.of(0, count))
                .stream()
                .map(this::toDailyResponse)
                .toList();
        return reverse(candles);
    }

    private List<StockCandleResponse> readMinuteCandles(Stock stock, int count) {
        List<StockCandleResponse> candles = stockMinuteCandleRepository.findByStockOrderByCandleTimeDesc(stock, PageRequest.of(0, count))
                .stream()
                .map(this::toMinuteResponse)
                .toList();
        return reverse(candles);
    }

    private StockCandleResponse toDailyResponse(StockDailyCandle candle) {
        return StockCandleResponse.builder()
                .timestamp(candle.getTradeDate().atStartOfDay())
                .openPrice(candle.getOpenPrice())
                .highPrice(candle.getHighPrice())
                .lowPrice(candle.getLowPrice())
                .closePrice(candle.getClosePrice())
                .volume(candle.getVolume())
                .build();
    }

    private StockCandleResponse toMinuteResponse(StockMinuteCandle candle) {
        return StockCandleResponse.builder()
                .timestamp(candle.getCandleTime())
                .openPrice(candle.getOpenPrice())
                .highPrice(candle.getHighPrice())
                .lowPrice(candle.getLowPrice())
                .closePrice(candle.getClosePrice())
                .volume(candle.getVolume())
                .build();
    }

    private List<StockCandleResponse> reverse(List<StockCandleResponse> candles) {
        List<StockCandleResponse> copy = new java.util.ArrayList<>(candles);
        Collections.reverse(copy);
        return copy;
    }

    private int estimateMinuteReadCount(ChartInterval interval, int count) {
        return Math.max(count, count * interval.minuteStep());
    }

    private int estimateDailyReadCount(ChartInterval interval, int count) {
        return switch (interval) {
            case WEEKLY -> Math.max(count * 7, count);
            case MONTHLY -> Math.max(count * 31, count);
            default -> count;
        };
    }

    private List<StockCandleResponse> trimToCount(List<StockCandleResponse> candles, int count) {
        if (candles.size() <= count) {
            return candles;
        }
        return new java.util.ArrayList<>(candles.subList(candles.size() - count, candles.size()));
    }

    private record CachedPrice(StockPriceResponse response, long expiresAt) {
    }
}
