package com.ssafy.backend.domain.aireport.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(description = "종목 상세 AI 리포트 응답")
public record StockDetailReportResponse(
        @Schema(description = "리포트 제목")
        String reportTitle,

        @Schema(description = "헤더 섹션")
        HeaderSection header,

        @Schema(description = "투자 핵심 요약 섹션")
        InvestmentSummarySection investmentSummary,

        @Schema(description = "성장성 분석 섹션")
        GrowthAnalysisSection growthAnalysis,

        @Schema(description = "리스크 점검 섹션")
        List<RiskCheckItem> riskChecks,

        @Schema(description = "최신 관련 뉴스 섹션")
        List<LatestNewsItem> latestNews,

        @Schema(description = "동종 업계 비교 섹션")
        List<PeerComparisonItem> peerComparisons,

        @Schema(description = "밸류에이션 섹션")
        ValuationSection valuation,

        @Schema(description = "생성 시각", example = "2026-03-19T18:20:00")
        String generatedAt
) {
    @Schema(description = "종목 리포트 헤더")
    public record HeaderSection(
            @Schema(description = "종목 라벨", example = "Samsung Electronics (005930)")
            String stockLabel,

            @Schema(description = "헤드라인 문구")
            String title,

            @Schema(description = "업데이트 시각 문구")
            String updatedAt
    ) {
    }

    @Schema(description = "투자 핵심 요약 내용")
    public record InvestmentSummarySection(
            @Schema(description = "종합 의견", example = "BUY")
            String opinion,

            @Schema(description = "목표 주가", example = "92000")
            int targetPrice,

            @Schema(description = "상승 또는 하락 여력", example = "12.4")
            double upsideRate,

            @Schema(description = "서술형 요약")
            String summary
    ) {
    }

    @Schema(description = "성장성 분석 내용")
    public record GrowthAnalysisSection(
            @Schema(description = "섹션 제목")
            String title,

            @Schema(description = "성장 동력 목록")
            List<String> drivers,

            @Schema(description = "연간 매출 차트 제목")
            String annualRevenueTitle,

            @Schema(description = "연간 매출 단위")
            String annualRevenueUnit,

            @Schema(description = "연간 매출 데이터")
            List<AnnualRevenuePoint> annualRevenues,

            @Schema(description = "AI 해석 문구")
            String aiView
    ) {
    }

    @Schema(description = "연간 매출 데이터 포인트")
    public record AnnualRevenuePoint(
            @Schema(description = "연도", example = "2026")
            int year,

            @Schema(description = "매출액, 조원 단위", example = "352.0")
            double revenue,

            @Schema(description = "예상치 여부")
            boolean isEstimate
    ) {
    }

    @Schema(description = "리스크 점검 항목")
    public record RiskCheckItem(
            @Schema(description = "리스크 항목명")
            String title,

            @Schema(description = "리스크 수준 라벨")
            String levelLabel,

            @Schema(description = "리스크 점수", example = "64")
            int score,

            @Schema(description = "리스크 설명")
            String description
    ) {
    }

    @Schema(description = "종목 상세 리포트 최신 뉴스 항목")
    public record LatestNewsItem(
            @Schema(description = "톤 라벨", example = "긍정")
            String toneLabel,

            @Schema(description = "뉴스 제목")
            String title,

            @Schema(description = "언론사")
            String source,

            @Schema(description = "상대적 발행 시각")
            String publishedAt,

            @Schema(description = "감성 라벨")
            String sentiment,

            @Schema(description = "원문 기사 URL")
            String url
    ) {
    }

    @Schema(description = "동종 업계 비교 지표")
    public record PeerComparisonItem(
            @Schema(description = "비교 대상 이름")
            String name,

            @Schema(description = "지표 이름")
            String metric,

            @Schema(description = "지표 값")
            double value,

            @Schema(description = "강조 표시 여부")
            boolean highlighted
    ) {
    }

    @Schema(description = "밸류에이션 요약 섹션")
    public record ValuationSection(
            @Schema(description = "52주 밴드 내 현재 위치", example = "35")
            int currentPositionPercent,

            @Schema(description = "현재가", example = "72100")
            int currentPrice,

            @Schema(description = "52주 최저가", example = "54500")
            int lowPrice,

            @Schema(description = "52주 최고가", example = "75800")
            int highPrice,

            @Schema(description = "밸류에이션 해석")
            String insight
    ) {
    }
}
