package com.ssafy.backend.domain.aireport.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "AI 매매 리포트 응답")
public record TradeReportResponse(
        @Schema(description = "종목 코드", example = "005930")
        String stockCode,

        @Schema(description = "종목명", example = "삼성전자")
        String stockName,

        @Schema(description = "리포트 제목", example = "AI 투자 도우미")
        String reportTitle,

        @Schema(description = "리포트 부제", example = "주문 전 핵심 포인트를 한 번 더 확인해보세요.")
        String reportSubtitle,

        @Schema(description = "현재 주문 판단 섹션")
        TradeDecisionSection orderDecision,

        @Schema(description = "최근 수급 흐름 섹션")
        TradeInsightSection flowCheck,

        @Schema(description = "리스크 점검 섹션")
        TradeInsightSection riskCheck,

        @Schema(description = "AI 한줄 의견 섹션")
        TradeInsightSection aiOpinion,

        @Schema(description = "권장 액션", example = "REVIEW")
        String recommendedAction,

        @Schema(description = "생성 시각", example = "2026-03-19T18:20:00")
        String generatedAt
) {
    @Schema(description = "주문 판단 섹션")
    public record TradeDecisionSection(
            @Schema(description = "섹션 제목", example = "현재 주문 판단")
            String title,

            @Schema(description = "배지 라벨", example = "매수 검토")
            String badgeLabel,

            @Schema(description = "섹션 설명")
            String description
    ) {
    }

    @Schema(description = "요약 섹션")
    public record TradeInsightSection(
            @Schema(description = "섹션 제목", example = "최근 수급 흐름")
            String title,

            @Schema(description = "섹션 설명")
            String description
    ) {
    }
}
