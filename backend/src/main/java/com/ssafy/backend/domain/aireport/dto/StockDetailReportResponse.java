package com.ssafy.backend.domain.aireport.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(description = "Stock detail AI report response")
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

        @Schema(description = "Latest news section")
        List<LatestNewsItem> latestNews,

        @Schema(description = "Peer comparison section")
        List<PeerComparisonItem> peerComparisons,

        @Schema(description = "Valuation section")
        ValuationSection valuation,

        @Schema(description = "Generated timestamp", example = "2026-03-19T18:20:00")
        String generatedAt
) {
    @Schema(description = "Header data")
    public record HeaderSection(
            @Schema(description = "Stock label", example = "Samsung Electronics (005930)")
            String stockLabel,

            @Schema(description = "Headline")
            String title,

            @Schema(description = "Updated label")
            String updatedAt
    ) {
    }

    @Schema(description = "Investment summary data")
    public record InvestmentSummarySection(
            @Schema(description = "Opinion", example = "BUY")
            String opinion,

            @Schema(description = "Target price", example = "92000")
            int targetPrice,

            @Schema(description = "Upside or downside rate", example = "12.4")
            double upsideRate,

            @Schema(description = "Summary text")
            String summary
    ) {
    }

    @Schema(description = "Annual revenue chart bar")
    public record GrowthRevenueBar(
            @Schema(description = "Axis label", example = "23(A)")
            String label,

            @Schema(description = "Annual revenue in KRW", example = "302300000000000")
            Long revenue,

            @Schema(description = "Display value shown above the bar", example = "302")
            String displayValue,

            @Schema(description = "Data type", example = "actual")
            String dataType,

            @Schema(description = "Source label", example = "OpenDART Actual")
            String sourceLabel
    ) {
    }

    @Schema(description = "Annual revenue chart")
    public record GrowthRevenueChart(
            @Schema(description = "Chart subtitle", example = "연간 매출 추이")
            String subtitle,

            @Schema(description = "Chart unit label", example = "조원")
            String unitLabel,

            @Schema(description = "Chart bars")
            List<GrowthRevenueBar> bars,

            @Schema(description = "Estimate note")
            String estimateNote
    ) {
    }

    @Schema(description = "Growth analysis data")
    public record GrowthAnalysisSection(
            @Schema(description = "Section title")
            String title,

            @Schema(description = "Growth drivers")
            List<String> drivers,

            @Schema(description = "Annual revenue chart data")
            GrowthRevenueChart revenueChart,

            @Schema(description = "AI interpretation")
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

            @Schema(description = "Risk description")
            String description
    ) {
    }

    @Schema(description = "Latest news item")
    public record LatestNewsItem(
            @Schema(description = "Tone label", example = "긍정")
            String toneLabel,

            @Schema(description = "News title")
            String title,

            @Schema(description = "News source")
            String source,

            @Schema(description = "Published time label")
            String publishedAt,

            @Schema(description = "Sentiment label")
            String sentiment,

            @Schema(description = "Original article URL")
            String url
    ) {
    }

    @Schema(description = "Peer comparison item")
    public record PeerComparisonItem(
            @Schema(description = "Peer name")
            String name,

            @Schema(description = "Metric name")
            String metric,

            @Schema(description = "Metric value")
            double value,

            @Schema(description = "Highlight flag")
            boolean highlighted
    ) {
    }

    @Schema(description = "Valuation section")
    public record ValuationSection(
            @Schema(description = "Current position in 52-week band", example = "35")
            int currentPositionPercent,

            @Schema(description = "Current price", example = "72100")
            int currentPrice,

            @Schema(description = "52-week low price", example = "54500")
            int lowPrice,

            @Schema(description = "52-week high price", example = "75800")
            int highPrice,

            @Schema(description = "Valuation insight")
            String insight
    ) {
    }
}
