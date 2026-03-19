package com.ssafy.backend.domain.aireport.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(description = "AI stock detail report response")
public record StockDetailReportResponse(
        @Schema(description = "Report title")
        String reportTitle,

        @Schema(description = "Header section")
        HeaderSection header,

        @Schema(description = "Investment summary section")
        InvestmentSummarySection investmentSummary,

        @Schema(description = "Growth analysis section")
        GrowthAnalysisSection growthAnalysis,

        @Schema(description = "Risk check section")
        List<RiskCheckItem> riskChecks,

        @Schema(description = "Latest related news section")
        List<LatestNewsItem> latestNews,

        @Schema(description = "Peer comparison section")
        List<PeerComparisonItem> peerComparisons,

        @Schema(description = "Valuation section")
        ValuationSection valuation,

        @Schema(description = "Generated timestamp", example = "2026-03-19T18:20:00")
        String generatedAt
) {
    @Schema(description = "Header block for the stock report")
    public record HeaderSection(
            @Schema(description = "Stock label", example = "Samsung Electronics (005930)")
            String stockLabel,

            @Schema(description = "Headline text")
            String title,

            @Schema(description = "Updated timestamp text")
            String updatedAt
    ) {
    }

    @Schema(description = "Investment summary content")
    public record InvestmentSummarySection(
            @Schema(description = "Overall opinion", example = "BUY")
            String opinion,

            @Schema(description = "Target price", example = "92000")
            int targetPrice,

            @Schema(description = "Upside/downside rate", example = "12.4")
            double upsideRate,

            @Schema(description = "Narrative summary")
            String summary
    ) {
    }

    @Schema(description = "Growth analysis content")
    public record GrowthAnalysisSection(
            @Schema(description = "Section title")
            String title,

            @Schema(description = "Growth drivers")
            List<String> drivers,

            @Schema(description = "AI view text")
            String aiView
    ) {
    }

    @Schema(description = "Risk check item")
    public record RiskCheckItem(
            @Schema(description = "Risk title")
            String title,

            @Schema(description = "Risk level label")
            String levelLabel,

            @Schema(description = "Risk score", example = "64")
            int score,

            @Schema(description = "Explanation for this risk")
            String description
    ) {
    }

    @Schema(description = "Latest news item for the stock detail report")
    public record LatestNewsItem(
            @Schema(description = "Tone label", example = "Positive")
            String toneLabel,

            @Schema(description = "News title")
            String title,

            @Schema(description = "Press source")
            String source,

            @Schema(description = "Relative publish time")
            String publishedAt,

            @Schema(description = "Sentiment label")
            String sentiment,

            @Schema(description = "Original article URL")
            String url
    ) {
    }

    @Schema(description = "Peer comparison metric")
    public record PeerComparisonItem(
            @Schema(description = "Compared item name")
            String name,

            @Schema(description = "Metric name")
            String metric,

            @Schema(description = "Metric value")
            double value,

            @Schema(description = "Whether this row should be emphasized")
            boolean highlighted
    ) {
    }

    @Schema(description = "Valuation summary section")
    public record ValuationSection(
            @Schema(description = "Current position in the 52-week band", example = "35")
            int currentPositionPercent,

            @Schema(description = "Current price", example = "72100")
            int currentPrice,

            @Schema(description = "52-week low", example = "54500")
            int lowPrice,

            @Schema(description = "52-week high", example = "75800")
            int highPrice,

            @Schema(description = "Valuation insight")
            String insight
    ) {
    }
}
