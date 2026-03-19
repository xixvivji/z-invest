package com.ssafy.backend.domain.aireport.client;

import com.ssafy.backend.domain.aireport.dto.ShortformReportResponse;
import com.ssafy.backend.domain.aireport.dto.StockDetailReportResponse;
import com.ssafy.backend.domain.aireport.dto.TradeReportResponse;
import com.ssafy.backend.global.config.AiReportProperties;
import com.ssafy.backend.global.exception.ServiceUnavailableException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

@Component
@RequiredArgsConstructor
public class AiReportClient {
    private final RestTemplate restTemplate;
    private final AiReportProperties aiReportProperties;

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

        try {
            T response = restTemplate.postForObject(url, request, responseType);
            if (response == null) {
                throw new ServiceUnavailableException("AI report service returned an empty response.");
            }
            return response;
        } catch (RestClientException ex) {
            throw new ServiceUnavailableException("AI report service is unavailable: " + ex.getMessage());
        }
    }

    public record TradeGenerateRequest(
            String stockCode,
            String stockName,
            String tradeMode,
            long currentPrice,
            Long orderPrice,
            Integer quantity,
            Double holdingRatio,
            Double changeRate,
            boolean forceRefresh
    ) {
    }

    public record ShortformGenerateRequest(
            String shortformId,
            String stockCode,
            String stockName,
            String aiSummary,
            long currentPrice,
            Double changeRate,
            Long foreignNetBuyQuantity,
            Long institutionNetBuyQuantity,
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
            boolean forceRefresh
    ) {
    }
}
