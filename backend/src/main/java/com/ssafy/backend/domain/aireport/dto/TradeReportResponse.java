package com.ssafy.backend.domain.aireport.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(description = "AI trade report response")
public record TradeReportResponse(
        @Schema(description = "Stock code", example = "005930")
        String stockCode,

        @Schema(description = "Stock name", example = "Samsung Electronics")
        String stockName,

        @Schema(description = "Report title", example = "AI Investment Assistant")
        String reportTitle,

        @Schema(description = "Headline for the risk summary")
        String headline,

        @Schema(description = "Risk label", example = "High")
        String riskLabel,

        @Schema(description = "Risk score in [0,100]", example = "78")
        int riskScore,

        @Schema(description = "News section title")
        String latestNewsTitle,

        @Schema(description = "Latest news cards used in the modal")
        List<TradeNewsItem> latestNews,

        @Schema(description = "Advisor section title")
        String advisorTitle,

        @Schema(description = "Advisor message for the user")
        String advisorAdvice,

        @Schema(description = "Recommended action keyword", example = "WAIT")
        String recommendedAction,

        @Schema(description = "Generated timestamp", example = "2026-03-19T18:20:00")
        String generatedAt
) {
    @Schema(description = "Trade modal news item")
    public record TradeNewsItem(
            @Schema(description = "Category label", example = "Market volatility")
            String category,

            @Schema(description = "News title")
            String title,

            @Schema(description = "One-line news summary")
            String description,

            @Schema(description = "Relative publish time", example = "2 hours ago")
            String publishedAt,

            @Schema(description = "Sentiment label from AI news analysis", example = "positive")
            String sentiment,

            @Schema(description = "Original article URL")
            String url
    ) {
    }
}
