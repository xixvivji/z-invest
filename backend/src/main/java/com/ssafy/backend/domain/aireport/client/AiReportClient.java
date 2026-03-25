package com.ssafy.backend.domain.aireport.client;

import com.ssafy.backend.domain.aireport.dto.ShortformReportResponse;
import com.ssafy.backend.domain.aireport.dto.StockDetailReportResponse;
import com.ssafy.backend.domain.aireport.dto.TradeReportResponse;
import com.ssafy.backend.global.config.AiReportProperties;
import com.ssafy.backend.global.exception.ServiceUnavailableException;
import java.util.List;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

@Component
@Slf4j
public class AiReportClient {
    private static final int MAX_ATTEMPTS = 3;
    private static final long RETRY_DELAY_MILLIS = 700L;

    private final RestTemplate restTemplate;
    private final AiReportProperties aiReportProperties;

    public AiReportClient(
            @Qualifier("aiReportRestTemplate") RestTemplate restTemplate,
            AiReportProperties aiReportProperties
    ) {
        this.restTemplate = restTemplate;
        this.aiReportProperties = aiReportProperties;
    }

    public TradeReportResponse generateTradeReport(TradeGenerateRequest request) {
        return post("/ai/reports/trade", request, TradeReportResponse.class);
    }

    public ShortformReportResponse generateShortformReport(ShortformGenerateRequest request) {
        return post("/ai/reports/shortform", request, ShortformReportResponse.class);
    }

    public StockDetailReportResponse generateStockDetailReport(StockDetailGenerateRequest request) {
        return post("/ai/reports/stock-detail", request, StockDetailReportResponse.class);
    }

    private <T> T post(String path, Object request, Class<T> responseType) {
        String baseUrl = aiReportProperties.getBaseUrl();
        if (baseUrl == null || baseUrl.isBlank()) {
            throw new ServiceUnavailableException("AI report base URL is not configured.");
        }

        String url = UriComponentsBuilder.fromUriString(baseUrl)
                .path(path)
                .toUriString();

        RestClientException lastException = null;
        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            try {
                T response = restTemplate.postForObject(url, request, responseType);
                if (response == null) {
                    throw new ServiceUnavailableException("AI report service returned an empty response.");
                }
                return response;
            } catch (RestClientException ex) {
                lastException = ex;
                log.warn(
                        "AI report request failed: path={}, attempt={}/{}, message={}",
                        path,
                        attempt,
                        MAX_ATTEMPTS,
                        ex.getMessage()
                );
                if (attempt < MAX_ATTEMPTS) {
                    sleepBeforeRetry();
                }
            }
        }

        throw new ServiceUnavailableException(
                "AI report service is unavailable: "
                        + (lastException == null ? "unknown error" : lastException.getMessage())
        );
    }

    private void sleepBeforeRetry() {
        try {
            Thread.sleep(RETRY_DELAY_MILLIS);
        } catch (InterruptedException interruptedException) {
            Thread.currentThread().interrupt();
            throw new ServiceUnavailableException("AI report retry was interrupted.");
        }
    }

    public record TradeGenerateRequest(
            String stockCode,
            String stockName,
            String sector,
            String tradeMode,
            long currentPrice,
            Long orderPrice,
            Integer quantity,
            Double holdingRatio,
            Double changeRate,
            Long fiftyTwoWeekHighPrice,
            Long fiftyTwoWeekLowPrice,
            Double operatingProfitMargin,
            CandleMetricsInput candleMetrics,
            PositionContextInput positionContext,
            boolean forceRefresh
    ) {
    }

    public record ShortformGenerateRequest(
            String shortformId,
            String stockCode,
            String stockName,
            String title,
            String aiSummary,
            String sttSummary1,
            String sttSummary2,
            String sttSummary3,
            String sector,
            long currentPrice,
            Double changeRate,
            Long foreignNetBuyQuantity,
            Long institutionNetBuyQuantity,
            Integer durationSeconds,
            Long likeCount,
            Long viewCount,
            boolean official,
            CandleMetricsInput candleMetrics,
            PositionContextInput positionContext,
            boolean forceRefresh
    ) {
    }

    public record StockDetailGenerateRequest(
            String stockCode,
            String stockName,
            String market,
            String sector,
            long currentPrice,
            Double changeRate,
            Long marketCap,
            Double per,
            Double pbr,
            Long eps,
            Long bps,
            Long fiftyTwoWeekHighPrice,
            Long fiftyTwoWeekLowPrice,
            Double operatingProfitMargin,
            Long foreignNetBuyQuantity,
            Long institutionNetBuyQuantity,
            CandleMetricsInput candleMetrics,
            PositionContextInput positionContext,
            List<PeerComparisonInput> peerComparisons,
            List<AnnualRevenueInput> annualRevenueSeries,
            boolean forceRefresh
    ) {
    }

    public record CandleMetricsInput(
            Double dailyTrendRate5,
            Double dailyTrendRate20,
            Double averageDailyRangeRate,
            Double latestDailyVolumeRatio,
            Double minuteTrendRate30,
            Double intradayRangeRate,
            Double latestMinuteVolumeRatio
    ) {
    }

    public record PositionContextInput(
            boolean hasHolding,
            Long holdingQuantity,
            Long averagePrice,
            Double unrealizedProfitRate,
            Integer recentBuyCount,
            Integer recentSellCount,
            String lastExecutionSide,
            Long lastExecutionPrice,
            String lastExecutedAt
    ) {
    }

    public record PeerComparisonInput(
            String name,
            String metric,
            double value,
            boolean highlighted
    ) {
    }

    public record AnnualRevenueInput(
            int fiscalYear,
            String label,
            Long revenue,
            String dataType,
            String sourceLabel
    ) {
    }
}
