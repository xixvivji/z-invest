package com.ssafy.backend.domain.stock.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "차트 백필 실행 결과")
public class StockBackfillResponse {
    @Schema(description = "대상 시장", example = "KOSPI")
    private String market;

    @Schema(description = "백필 interval", example = "DAILY")
    private String interval;

    @Schema(description = "특정 종목 대상이면 종목 코드", example = "005930")
    private String requestedStockCode;

    @Schema(description = "대상 종목 수", example = "1")
    private int stockCount;

    @Schema(description = "종목당 요청 개수", example = "600")
    private int requestedCount;

    @Schema(description = "저장 또는 갱신된 캔들 수", example = "600")
    private int savedCount;

    @Schema(description = "실행 시각", example = "2026-03-14T18:45:00")
    private LocalDateTime executedAt;
}
