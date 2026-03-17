package com.ssafy.backend.domain.stock.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "종목 차트 응답")
public class StockChartResponse {

    @Schema(description = "종목코드", example = "005930")
    private String code;

    @Schema(description = "종목명", example = "삼성전자")
    private String name;

    @Schema(description = "시장 구분", example = "KOSPI")
    private String market;

    @Schema(description = "차트 구간", example = "DAILY")
    private ChartInterval interval;

    @Schema(description = "요청한 캔들 수", example = "120")
    private int requestedCount;

    @Schema(description = "실제로 반환된 캔들 수", example = "120")
    private int candleCount;

    @Schema(description = "데이터 출처", example = "DB")
    private String source;

    @Schema(description = "가장 오래된 캔들 시각", example = "2025-09-01T00:00:00")
    private String firstCandleAt;

    @Schema(description = "가장 최신 캔들 시각", example = "2026-03-14T15:20:00")
    private String lastCandleAt;

    @Schema(description = "캔들 목록")
    private List<StockCandleResponse> candles;
}
