package com.ssafy.backend.domain.stock.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "주식 백필 실행 결과")
public class StockBackfillResponse {

    @Schema(description = "대상 시장", example = "KOSPI")
    private String market;

    @Schema(description = "백필 구간", example = "DAILY")
    private String interval;

    @Schema(description = "단일 종목 실행 시 요청한 종목코드", example = "005930")
    private String requestedStockCode;

    @Schema(description = "이번 실행에 포함된 종목 수", example = "20")
    private int stockCount;

    @Schema(description = "종목별 요청 캔들 수", example = "120")
    private int requestedCount;

    @Schema(description = "저장되거나 갱신된 캔들 수", example = "2400")
    private int savedCount;

    @Schema(description = "이번 배치에서 실제 처리한 종목 수", example = "20")
    private int processedStockCount;

    @Schema(description = "다음 배치 커서로 사용할 마지막 처리 종목코드", example = "005930")
    private String nextStockCode;

    @Schema(description = "이번 배치 이후 더 처리할 종목이 남아 있는지 여부", example = "true")
    private boolean hasMore;

    @Schema(description = "실행 시각", example = "2026-03-23T00:30:00")
    private LocalDateTime executedAt;
}
