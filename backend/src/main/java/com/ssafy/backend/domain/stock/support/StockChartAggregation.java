package com.ssafy.backend.domain.stock.support;

import com.ssafy.backend.domain.stock.dto.ChartInterval;
import com.ssafy.backend.domain.stock.dto.StockCandleResponse;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public final class StockChartAggregation {
    private StockChartAggregation() {
    }

    public static List<StockCandleResponse> aggregate(List<StockCandleResponse> candles, ChartInterval interval) {
        if (candles.isEmpty() || interval == ChartInterval.ONE_MINUTE || interval == ChartInterval.DAILY) {
            return candles;
        }

        return switch (interval) {
            case FIVE_MINUTE, FIFTEEN_MINUTE -> aggregateMinuteCandles(candles, interval.minuteStep());
            case WEEKLY -> aggregateByKey(candles, candle -> startOfWeek(candle.getTimestamp()));
            case MONTHLY -> aggregateByKey(candles, candle -> startOfMonth(candle.getTimestamp()));
            default -> candles;
        };
    }

    private static List<StockCandleResponse> aggregateMinuteCandles(List<StockCandleResponse> candles, int minuteStep) {
        return aggregateByKey(candles, candle -> floorMinute(candle.getTimestamp(), minuteStep));
    }

    private static List<StockCandleResponse> aggregateByKey(
            List<StockCandleResponse> candles,
            java.util.function.Function<StockCandleResponse, LocalDateTime> keyFunction
    ) {
        Map<LocalDateTime, CandleAccumulator> buckets = new LinkedHashMap<>();

        for (StockCandleResponse candle : candles) {
            LocalDateTime key = keyFunction.apply(candle);
            CandleAccumulator accumulator = buckets.computeIfAbsent(key, CandleAccumulator::new);
            accumulator.accept(candle);
        }

        List<StockCandleResponse> aggregated = new ArrayList<>(buckets.size());
        for (CandleAccumulator accumulator : buckets.values()) {
            aggregated.add(accumulator.toResponse());
        }
        return aggregated;
    }

    private static LocalDateTime floorMinute(LocalDateTime timestamp, int minuteStep) {
        int flooredMinute = (timestamp.getMinute() / minuteStep) * minuteStep;
        return timestamp.withSecond(0).withNano(0).withMinute(flooredMinute);
    }

    private static LocalDateTime startOfWeek(LocalDateTime timestamp) {
        LocalDate startDate = timestamp.toLocalDate().with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        return startDate.atStartOfDay();
    }

    private static LocalDateTime startOfMonth(LocalDateTime timestamp) {
        return timestamp.toLocalDate().withDayOfMonth(1).atStartOfDay();
    }

    private static final class CandleAccumulator {
        private final LocalDateTime timestamp;
        private long openPrice;
        private long highPrice;
        private long lowPrice;
        private long closePrice;
        private long volume;
        private boolean initialized;

        private CandleAccumulator(LocalDateTime timestamp) {
            this.timestamp = timestamp;
        }

        private void accept(StockCandleResponse candle) {
            if (!initialized) {
                openPrice = candle.getOpenPrice();
                highPrice = candle.getHighPrice();
                lowPrice = candle.getLowPrice();
                closePrice = candle.getClosePrice();
                volume = candle.getVolume();
                initialized = true;
                return;
            }

            highPrice = Math.max(highPrice, candle.getHighPrice());
            lowPrice = Math.min(lowPrice, candle.getLowPrice());
            closePrice = candle.getClosePrice();
            volume += candle.getVolume();
        }

        private StockCandleResponse toResponse() {
            return StockCandleResponse.builder()
                    .timestamp(timestamp)
                    .openPrice(openPrice)
                    .highPrice(highPrice)
                    .lowPrice(lowPrice)
                    .closePrice(closePrice)
                    .volume(volume)
                    .build();
        }
    }
}
