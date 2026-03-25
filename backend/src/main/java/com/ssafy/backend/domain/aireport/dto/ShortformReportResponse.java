package com.ssafy.backend.domain.aireport.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(description = "숏폼 요약 모달용 AI 리포트 응답")
public record ShortformReportResponse(
        @Schema(description = "리포트 제목")
        String reportTitle,

        @Schema(description = "헤더에 표시할 종목 라벨")
        String stockLabel,

        @Schema(description = "영상 요약 목록")
        List<VideoSummaryPoint> videoSummary,

        @Schema(description = "초보자용 분석 섹션 제목")
        String beginnerAnalysisTitle,

        @Schema(description = "숏폼용 지표 카드 목록")
        List<IndicatorCard> indicatorCards,

        @Schema(description = "리스크 뉴스 섹션 제목")
        String riskNewsTitle,

        @Schema(description = "숏폼 맥락에 연결된 뉴스 카드 목록")
        List<RiskNewsItem> riskNews,

        @Schema(description = "CTA 버튼 문구")
        String ctaText,

        @Schema(description = "생성 시각", example = "2026-03-19T18:20:00")
        String generatedAt
) {
    @Schema(description = "숏폼 영상 요약 항목")
    public record VideoSummaryPoint(
            @Schema(description = "요약 문구")
            String text
    ) {
    }

    @Schema(description = "숏폼 리포트용 지표 카드")
    public record IndicatorCard(
            @Schema(description = "카드 제목")
            String title,

            @Schema(description = "카드 부제")
            String subtitle,

            @Schema(description = "핵심 값 문구")
            String valueText,

            @Schema(description = "값 강조 톤", allowableValues = {"positive", "warning"})
            String valueTone,

            @Schema(description = "상세 설명")
            String description
    ) {
    }

    @Schema(description = "숏폼 리포트 뉴스 영향 항목")
    public record RiskNewsItem(
            @Schema(description = "영향 점수", example = "45")
            int score,

            @Schema(description = "배지 라벨", example = "영향력")
            String label,

            @Schema(description = "뉴스 제목")
            String title,

            @Schema(description = "언론사")
            String source,

            @Schema(description = "상대적 발행 시각")
            String publishedAt,

            @Schema(description = "표시 톤", allowableValues = {"positive", "negative", "neutral"})
            String tone,

            @Schema(description = "기사 원문 URL")
            String url
    ) {
    }
}
