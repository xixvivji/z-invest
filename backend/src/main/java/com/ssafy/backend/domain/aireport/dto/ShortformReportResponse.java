package com.ssafy.backend.domain.aireport.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(description = "AI report response for a shortform summary modal")
public record ShortformReportResponse(
        @Schema(description = "Report title")
        String reportTitle,

        @Schema(description = "Stock label shown in the header")
        String stockLabel,

        @Schema(description = "Video summary bullets")
        List<VideoSummaryPoint> videoSummary,

        @Schema(description = "Beginner analysis section title")
        String beginnerAnalysisTitle,

        @Schema(description = "Indicator cards for the shortform")
        List<IndicatorCard> indicatorCards,

        @Schema(description = "Risk news section title")
        String riskNewsTitle,

        @Schema(description = "News cards linked to the shortform context")
        List<RiskNewsItem> riskNews,

        @Schema(description = "CTA button text")
        String ctaText,

        @Schema(description = "Generated timestamp", example = "2026-03-19T18:20:00")
        String generatedAt
) {
    @Schema(description = "Shortform video summary point")
    public record VideoSummaryPoint(
            @Schema(description = "Summary text")
            String text
    ) {
    }

    @Schema(description = "Indicator card for the shortform report")
    public record IndicatorCard(
            @Schema(description = "Card title")
            String title,

            @Schema(description = "Card subtitle")
            String subtitle,

            @Schema(description = "Main value text")
            String valueText,

            @Schema(description = "Tone for the value", allowableValues = {"positive", "warning"})
            String valueTone,

            @Schema(description = "Detailed explanation")
            String description
    ) {
    }

    @Schema(description = "News impact item for the shortform report")
    public record RiskNewsItem(
            @Schema(description = "Impact score", example = "45")
            int score,

            @Schema(description = "Badge label", example = "Impact")
            String label,

            @Schema(description = "News title")
            String title,

            @Schema(description = "Press source")
            String source,

            @Schema(description = "Relative publish time")
            String publishedAt,

            @Schema(description = "Tone", allowableValues = {"positive", "negative"})
            String tone
    ) {
    }
}
