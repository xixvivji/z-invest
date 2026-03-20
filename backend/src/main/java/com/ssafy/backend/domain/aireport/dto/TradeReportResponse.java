package com.ssafy.backend.domain.aireport.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(description = "AI 매매 리포트 응답")
public record TradeReportResponse(
        @Schema(description = "종목 코드", example = "005930")
        String stockCode,

        @Schema(description = "종목명", example = "Samsung Electronics")
        String stockName,

        @Schema(description = "리포트 제목", example = "AI 투자 도우미")
        String reportTitle,

        @Schema(description = "위험도 요약 헤드라인")
        String headline,

        @Schema(description = "위험도 라벨", example = "높음")
        String riskLabel,

        @Schema(description = "위험 점수(0~100)", example = "78")
        int riskScore,

        @Schema(description = "뉴스 섹션 제목")
        String latestNewsTitle,

        @Schema(description = "모달에 표시할 최신 뉴스 카드 목록")
        List<TradeNewsItem> latestNews,

        @Schema(description = "AI 조언 섹션 제목")
        String advisorTitle,

        @Schema(description = "사용자에게 제공할 AI 조언")
        String advisorAdvice,

        @Schema(description = "권장 액션 키워드", example = "WAIT")
        String recommendedAction,

        @Schema(description = "생성 시각", example = "2026-03-19T18:20:00")
        String generatedAt
) {
    @Schema(description = "매매 모달 뉴스 항목")
    public record TradeNewsItem(
            @Schema(description = "카테고리 라벨", example = "시장 변동성")
            String category,

            @Schema(description = "뉴스 제목")
            String title,

            @Schema(description = "한 줄 뉴스 요약")
            String description,

            @Schema(description = "상대적 발행 시각", example = "2시간 전")
            String publishedAt,

            @Schema(description = "AI 뉴스 분석 감성 라벨", example = "긍정")
            String sentiment,

            @Schema(description = "원문 기사 URL")
            String url
    ) {
    }
}
