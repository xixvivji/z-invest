package com.ssafy.backend.domain.aireport.service;

import com.ssafy.backend.domain.aireport.client.AiReportClient;
import com.ssafy.backend.domain.aireport.client.AiReportClient.AnnualRevenueInput;
import com.ssafy.backend.domain.aireport.client.AiReportClient.CandleMetricsInput;
import com.ssafy.backend.domain.aireport.client.AiReportClient.PeerComparisonInput;
import com.ssafy.backend.domain.aireport.client.AiReportClient.PositionContextInput;
import com.ssafy.backend.domain.aireport.client.AiReportClient.ShortformGenerateRequest;
import com.ssafy.backend.domain.aireport.client.AiReportClient.StockDetailGenerateRequest;
import com.ssafy.backend.domain.aireport.client.AiReportClient.TradeGenerateRequest;
import com.ssafy.backend.domain.aireport.dto.ShortformReportResponse;
import com.ssafy.backend.domain.aireport.dto.StockDetailReportResponse;
import com.ssafy.backend.domain.aireport.dto.TradeReportRequest;
import com.ssafy.backend.domain.aireport.dto.TradeReportResponse;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.invest.holding.entity.Holding;
import com.ssafy.backend.domain.invest.holding.repository.HoldingRepository;
import com.ssafy.backend.domain.invest.order.entity.OrderSide;
import com.ssafy.backend.domain.invest.order.entity.StockOrderExecution;
import com.ssafy.backend.domain.invest.order.repository.StockOrderExecutionRepository;
import com.ssafy.backend.domain.shortform.entity.Shortform;
import com.ssafy.backend.domain.shortform.entity.ShortformStock;
import com.ssafy.backend.domain.shortform.entity.ShortformSttResult;
import com.ssafy.backend.domain.shortform.entity.enums.ShortformStatus;
import com.ssafy.backend.domain.shortform.repository.ShortformRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformStockRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformSttResultRepository;
import com.ssafy.backend.domain.stock.dto.StockDetailResponse;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.dart.DartFinancialClient;
import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.entity.StockDailyCandle;
import com.ssafy.backend.domain.stock.entity.StockMinuteCandle;
import com.ssafy.backend.domain.stock.repository.StockDailyCandleRepository;
import com.ssafy.backend.domain.stock.repository.StockMinuteCandleRepository;
import com.ssafy.backend.domain.stock.repository.StockRepository;
import com.ssafy.backend.domain.stock.service.StockService;
import com.ssafy.backend.global.exception.NotFoundException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AiReportService {
    private static final MarketType SERVICE_MARKET = MarketType.KOSPI;
    private static final int PEER_PAGE_SIZE = 5;
    private static final int DAILY_CANDLE_WINDOW = 20;
    private static final int MINUTE_CANDLE_WINDOW = 30;
    private static final int DAILY_VOLUME_BASELINE = 5;
    private static final int MINUTE_VOLUME_BASELINE = 10;
    private static final int RECENT_EXECUTION_LOOKBACK_DAYS = 7;

    private final AiReportClient aiReportClient;
    private final StockService stockService;
    private final ShortformRepository shortformRepository;
    private final ShortformStockRepository shortformStockRepository;
    private final ShortformSttResultRepository shortformSttResultRepository;
    private final StockRepository stockRepository;
    private final AppUserResolver appUserResolver;
    private final HoldingRepository holdingRepository;
    private final StockOrderExecutionRepository stockOrderExecutionRepository;
    private final StockDailyCandleRepository stockDailyCandleRepository;
    private final StockMinuteCandleRepository stockMinuteCandleRepository;
    private final DartFinancialClient dartFinancialClient;

    public TradeReportResponse generateTradeReport(String userId, TradeReportRequest request) {
        Stock stock = getStock(request.stockCode());
        StockPriceResponse price = stockService.getCurrentPrice(request.stockCode());
        StockDetailResponse detail = StockDetailResponse.from(stock, price);

        return aiReportClient.generateTradeReport(
                new TradeGenerateRequest(
                        detail.getCode(),
                        detail.getName(),
                        defaultString(detail.getSector()),
                        request.tradeMode().trim().toLowerCase(Locale.ROOT),
                        price.getCurrentPrice(),
                        request.orderPrice(),
                        request.quantity(),
                        request.holdingRatio(),
                        price.getChangeRate(),
                        detail.getFiftyTwoWeekHighPrice(),
                        detail.getFiftyTwoWeekLowPrice(),
                        detail.getOperatingProfitMargin(),
                        buildCandleMetrics(stock),
                        buildPositionContext(userId, stock, price.getCurrentPrice()),
                        request.forceRefresh()
                )
        );
    }

    public ShortformReportResponse getShortformReport(String userId, String shortformId, boolean forceRefresh) {
        Shortform shortform = shortformRepository.findById(shortformId)
                .orElseThrow(() -> new NotFoundException("Shortform not found."));
        if (shortform.getStatus() != ShortformStatus.ACTIVE) {
            throw new NotFoundException("Shortform is not active.");
        }

        List<ShortformStock> stocks = shortformStockRepository.findByShortformId(shortformId);
        if (stocks.isEmpty()) {
            throw new NotFoundException("No stock tags found for this shortform.");
        }

        ShortformStock primaryStock = stocks.get(0);
        ShortformSttResult sttResult = shortformSttResultRepository.findById(shortformId).orElse(null);
        Stock stock = getStock(primaryStock.getStockTicker());
        StockPriceResponse price = stockService.getCurrentPrice(primaryStock.getStockTicker());

        return aiReportClient.generateShortformReport(
                new ShortformGenerateRequest(
                        shortformId,
                        stock.getCode(),
                        defaultString(primaryStock.getStockName(), stock.getName()),
                        defaultString(shortform.getTitle()),
                        defaultString(shortform.getAiSummary()),
                        sttResult != null ? defaultString(sttResult.getSummary1()) : "",
                        sttResult != null ? defaultString(sttResult.getSummary2()) : "",
                        sttResult != null ? defaultString(sttResult.getSummary3()) : "",
                        defaultString(stock.getSector()),
                        price.getCurrentPrice(),
                        price.getChangeRate(),
                        price.getForeignNetBuyQuantity(),
                        price.getInstitutionNetBuyQuantity(),
                        shortform.getDurationSeconds(),
                        shortform.getLikeCount(),
                        shortform.getViewCount(),
                        shortform.isOfficial(),
                        buildCandleMetrics(stock),
                        buildPositionContext(userId, stock, price.getCurrentPrice()),
                        forceRefresh
                )
        );
    }

    public StockDetailReportResponse getStockDetailReport(String userId, String stockCode, boolean forceRefresh) {
        Stock stock = getStock(stockCode);
        StockPriceResponse price = stockService.getCurrentPrice(stockCode);
        StockDetailResponse detail = StockDetailResponse.from(stock, price);

        return aiReportClient.generateStockDetailReport(
                new StockDetailGenerateRequest(
                        detail.getCode(),
                        detail.getName(),
                        detail.getMarket(),
                        defaultString(detail.getSector()),
                        price.getCurrentPrice(),
                        price.getChangeRate(),
                        detail.getMarketCap(),
                        detail.getPer(),
                        detail.getPbr(),
                        detail.getEps(),
                        detail.getBps(),
                        detail.getFiftyTwoWeekHighPrice(),
                        detail.getFiftyTwoWeekLowPrice(),
                        detail.getOperatingProfitMargin(),
                        detail.getForeignNetBuyQuantity(),
                        detail.getInstitutionNetBuyQuantity(),
                        buildCandleMetrics(stock),
                        buildPositionContext(userId, stock, price.getCurrentPrice()),
                        buildPeerComparisons(stock, detail),
                        buildAnnualRevenueSeries(stock),
                        forceRefresh
                )
        );
    }

    private Stock getStock(String stockCode) {
        return stockRepository.findByCodeAndMarketAndActiveTrue(normalizeCode(stockCode), SERVICE_MARKET)
                .orElseThrow(() -> new NotFoundException("Stock not found."));
    }

    private List<PeerComparisonInput> buildPeerComparisons(Stock stock, StockDetailResponse detail) {
        if (!StringUtils.hasText(detail.getSector())) {
            return List.of();
        }

        List<Stock> peers = stockRepository.findSectorPeers(
                SERVICE_MARKET,
                detail.getSector(),
                detail.getCode(),
                PageRequest.of(0, PEER_PAGE_SIZE)
        );

        List<PeerComparisonInput> operatingMarginInputs = buildOperatingMarginPeerComparisons(stock, peers);
        if (!operatingMarginInputs.isEmpty()) {
            return operatingMarginInputs;
        }

        List<StockDetailResponse> peerDetails = loadPeerDetails(peers, 2);
        List<PeerComparisonInput> perInputs = buildPeerComparisonInputs(
                detail,
                peerDetails,
                "PER",
                item -> positiveOrNull(item.getPer())
        );
        if (!perInputs.isEmpty()) {
            return perInputs;
        }

        return buildPeerComparisonInputs(
                detail,
                peerDetails,
                "PBR",
                item -> positiveOrNull(item.getPbr())
        );
    }

    private List<PeerComparisonInput> buildOperatingMarginPeerComparisons(Stock stock, List<Stock> peers) {
        if (stock.getOperatingProfitMargin() == null) {
            return List.of();
        }

        List<PeerComparisonInput> items = new ArrayList<>();
        items.add(new PeerComparisonInput(stock.getName(), "Operating Margin", stock.getOperatingProfitMargin(), true));

        for (Stock peer : peers) {
            if (peer.getOperatingProfitMargin() == null) {
                continue;
            }
            items.add(new PeerComparisonInput(peer.getName(), "Operating Margin", peer.getOperatingProfitMargin(), false));
            if (items.size() >= 3) {
                break;
            }
        }

        return items.size() >= 2 ? items : List.of();
    }

    private List<StockDetailResponse> loadPeerDetails(List<Stock> peers, int limit) {
        List<StockDetailResponse> peerDetails = new ArrayList<>();
        for (Stock peer : peers) {
            if (peerDetails.size() >= limit) {
                break;
            }
            try {
                peerDetails.add(stockService.getDetail(peer.getCode()));
            } catch (RuntimeException ignored) {
                // Peer detail is auxiliary data. Skip failures instead of failing the whole report.
            }
        }
        return peerDetails;
    }

    private List<PeerComparisonInput> buildPeerComparisonInputs(StockDetailResponse detail,
                                                                List<StockDetailResponse> peerDetails,
                                                                String metric,
                                                                Function<StockDetailResponse, Double> extractor) {
        Double ownValue = extractor.apply(detail);
        if (ownValue == null) {
            return List.of();
        }

        List<PeerComparisonInput> items = new ArrayList<>();
        items.add(new PeerComparisonInput(detail.getName(), metric, ownValue, true));

        for (StockDetailResponse peerDetail : peerDetails) {
            Double peerValue = extractor.apply(peerDetail);
            if (peerValue == null) {
                continue;
            }
            items.add(new PeerComparisonInput(peerDetail.getName(), metric, peerValue, false));
        }

        return items.size() >= 2 ? items : List.of();
    }

    private List<AnnualRevenueInput> buildAnnualRevenueSeries(Stock stock) {
        Map<Integer, BigDecimal> actualRevenues = dartFinancialClient.fetchAnnualRevenueSeries(stock.getCode(), 2023, 2025);
        Long revenue2023 = toLong(actualRevenues.get(2023));
        Long revenue2024 = toLong(actualRevenues.get(2024));
        Long revenue2025 = toLong(actualRevenues.get(2025));
        Long revenue2026Estimate = estimateAnnualRevenue2026(revenue2023, revenue2024, revenue2025);

        return List.of(
                new AnnualRevenueInput(2023, "23(A)", revenue2023, "actual", "OpenDART Actual"),
                new AnnualRevenueInput(2024, "24(A)", revenue2024, "actual", "OpenDART Actual"),
                new AnnualRevenueInput(2025, "25(A)", revenue2025, "actual", "OpenDART Actual"),
                new AnnualRevenueInput(
                        2026,
                        "26(E)",
                        revenue2026Estimate,
                        revenue2026Estimate == null ? "estimate" : "fallback",
                        revenue2026Estimate == null ? "Estimate Unavailable" : "Internal Estimate"
                )
        );
    }

    private Long estimateAnnualRevenue2026(Long revenue2023, Long revenue2024, Long revenue2025) {
        if (revenue2025 == null || revenue2025 <= 0L) {
            return null;
        }

        Double growthRate = null;
        if (revenue2024 != null && revenue2024 > 0L) {
            growthRate = ((double) revenue2025 - revenue2024) / revenue2024;
        } else if (revenue2023 != null && revenue2023 > 0L) {
            growthRate = Math.pow((double) revenue2025 / revenue2023, 1.0d / 2.0d) - 1.0d;
        }

        if (growthRate == null) {
            return revenue2025;
        }

        double boundedGrowthRate = Math.max(-0.4d, Math.min(0.6d, growthRate));
        return Math.max(0L, Math.round(revenue2025 * (1.0d + boundedGrowthRate)));
    }

    private Long toLong(BigDecimal value) {
        return value == null ? null : value.longValue();
    }

    private CandleMetricsInput buildCandleMetrics(Stock stock) {
        List<StockDailyCandle> dailyCandles = stockDailyCandleRepository.findByStockOrderByTradeDateDesc(
                stock,
                PageRequest.of(0, DAILY_CANDLE_WINDOW)
        );
        List<StockMinuteCandle> minuteCandles = stockMinuteCandleRepository.findByStockOrderByCandleTimeDesc(
                stock,
                PageRequest.of(0, MINUTE_CANDLE_WINDOW)
        );

        return new CandleMetricsInput(
                computeDailyTrendRate(dailyCandles, 5),
                computeDailyTrendRate(dailyCandles, 20),
                computeAverageDailyRangeRate(dailyCandles, 5),
                computeDailyVolumeRatio(dailyCandles, DAILY_VOLUME_BASELINE),
                computeMinuteTrendRate(minuteCandles, MINUTE_CANDLE_WINDOW),
                computeIntradayRangeRate(minuteCandles),
                computeMinuteVolumeRatio(minuteCandles, MINUTE_VOLUME_BASELINE)
        );
    }

    private PositionContextInput buildPositionContext(String userId, Stock stock, long currentPrice) {
        if (!StringUtils.hasText(userId) || "anonymousUser".equalsIgnoreCase(userId.trim())) {
            return null;
        }

        AppUser appUser;
        try {
            appUser = appUserResolver.resolve(userId);
        } catch (RuntimeException exception) {
            return null;
        }
        Holding holding = holdingRepository.findByAppUserAndStock(appUser, stock).orElse(null);
        List<StockOrderExecution> executions = stockOrderExecutionRepository
                .findAllByStockOrderAppUserAndStockOrderStockOrderByExecutedAtDesc(appUser, stock);

        boolean hasHolding = holding != null && holding.getQuantity() > 0;
        Long holdingQuantity = hasHolding ? holding.getQuantity() : null;
        Long averagePrice = hasHolding ? holding.getAveragePrice() : null;
        Double unrealizedProfitRate = averagePrice == null
                ? null
                : computePercentageChange(currentPrice, averagePrice);

        LocalDateTime threshold = LocalDateTime.now().minusDays(RECENT_EXECUTION_LOOKBACK_DAYS);
        int recentBuyCount = 0;
        int recentSellCount = 0;
        for (StockOrderExecution execution : executions) {
            if (execution.getExecutedAt() == null || execution.getExecutedAt().isBefore(threshold)) {
                continue;
            }
            if (execution.getStockOrder().getSide() == OrderSide.BUY) {
                recentBuyCount++;
            } else if (execution.getStockOrder().getSide() == OrderSide.SELL) {
                recentSellCount++;
            }
        }

        StockOrderExecution latestExecution = executions.isEmpty() ? null : executions.get(0);
        return new PositionContextInput(
                hasHolding,
                holdingQuantity,
                averagePrice,
                unrealizedProfitRate,
                recentBuyCount,
                recentSellCount,
                latestExecution == null ? "" : latestExecution.getStockOrder().getSide().name(),
                latestExecution == null ? null : latestExecution.getPrice(),
                latestExecution == null || latestExecution.getExecutedAt() == null
                        ? ""
                        : latestExecution.getExecutedAt().toString()
        );
    }

    private Double computeDailyTrendRate(List<StockDailyCandle> candles, int period) {
        if (candles.size() < period) {
            return null;
        }
        return computePercentageChange(candles.get(0).getClosePrice(), candles.get(period - 1).getClosePrice());
    }

    private Double computeMinuteTrendRate(List<StockMinuteCandle> candles, int period) {
        if (candles.size() < period) {
            return null;
        }
        return computePercentageChange(candles.get(0).getClosePrice(), candles.get(period - 1).getClosePrice());
    }

    private Double computeAverageDailyRangeRate(List<StockDailyCandle> candles, int sampleSize) {
        if (candles.isEmpty()) {
            return null;
        }

        int size = Math.min(sampleSize, candles.size());
        double sum = 0.0;
        int count = 0;
        for (int index = 0; index < size; index++) {
            StockDailyCandle candle = candles.get(index);
            if (candle.getOpenPrice() <= 0) {
                continue;
            }
            sum += ((double) (candle.getHighPrice() - candle.getLowPrice()) / candle.getOpenPrice()) * 100.0;
            count++;
        }
        return count == 0 ? null : roundToOneDecimal(sum / count);
    }

    private Double computeDailyVolumeRatio(List<StockDailyCandle> candles, int baselineWindow) {
        if (candles.size() < 2) {
            return null;
        }

        int sampleEndExclusive = Math.min(baselineWindow, candles.size());
        long latestVolume = candles.get(0).getVolume();
        long baselineVolume = 0L;
        int count = 0;
        for (int index = 1; index < sampleEndExclusive; index++) {
            baselineVolume += candles.get(index).getVolume();
            count++;
        }
        if (count == 0 || baselineVolume <= 0L) {
            return null;
        }
        return roundToOneDecimal((double) latestVolume / (baselineVolume / (double) count));
    }

    private Double computeMinuteVolumeRatio(List<StockMinuteCandle> candles, int baselineWindow) {
        if (candles.size() < 2) {
            return null;
        }

        int sampleEndExclusive = Math.min(baselineWindow, candles.size());
        long latestVolume = candles.get(0).getVolume();
        long baselineVolume = 0L;
        int count = 0;
        for (int index = 1; index < sampleEndExclusive; index++) {
            baselineVolume += candles.get(index).getVolume();
            count++;
        }
        if (count == 0 || baselineVolume <= 0L) {
            return null;
        }
        return roundToOneDecimal((double) latestVolume / (baselineVolume / (double) count));
    }

    private Double computeIntradayRangeRate(List<StockMinuteCandle> candles) {
        if (candles.isEmpty()) {
            return null;
        }

        long minLow = Long.MAX_VALUE;
        long maxHigh = Long.MIN_VALUE;
        for (StockMinuteCandle candle : candles) {
            minLow = Math.min(minLow, candle.getLowPrice());
            maxHigh = Math.max(maxHigh, candle.getHighPrice());
        }
        if (minLow <= 0 || maxHigh < minLow) {
            return null;
        }
        return roundToOneDecimal(((double) (maxHigh - minLow) / minLow) * 100.0);
    }

    private Double computePercentageChange(long latestValue, long baseValue) {
        if (baseValue <= 0) {
            return null;
        }
        return roundToOneDecimal(((double) (latestValue - baseValue) / baseValue) * 100.0);
    }

    private double roundToOneDecimal(double value) {
        return Math.round(value * 10.0) / 10.0;
    }

    private Double positiveOrNull(double value) {
        return value > 0 ? value : null;
    }

    private String normalizeCode(String stockCode) {
        return stockCode == null ? "" : stockCode.trim();
    }

    private String defaultString(String value) {
        return defaultString(value, "");
    }

    private String defaultString(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value;
    }
}
