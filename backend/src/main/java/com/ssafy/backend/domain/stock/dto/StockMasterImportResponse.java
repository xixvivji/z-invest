package com.ssafy.backend.domain.stock.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "종목 마스터 적재 결과")
public class StockMasterImportResponse {
    @Schema(description = "대상 시장", example = "KOSPI")
    private String market;

    @Schema(description = "적재 데이터 출처", example = "REMOTE_CSV")
    private String source;

    @Schema(description = "처리한 종목 수", example = "958")
    private int processed;

    @Schema(description = "신규 추가 수", example = "12")
    private int inserted;

    @Schema(description = "수정 수", example = "5")
    private int updated;

    @Schema(description = "비활성화 수", example = "1")
    private int deactivated;

    @Schema(description = "실행 시각", example = "2026-03-14T18:40:00")
    private LocalDateTime executedAt;
}
