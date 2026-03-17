package com.ssafy.backend.domain.stock.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "차트 캔들 단건 응답")
public class StockCandleResponse {

    @Schema(description = "캔들 기준 시각", example = "2026-03-14T15:20:00")
    private LocalDateTime timestamp;

    @Schema(description = "시가", example = "72100")
    private long openPrice;

    @Schema(description = "고가", example = "73800")
    private long highPrice;

    @Schema(description = "저가", example = "72000")
    private long lowPrice;

    @Schema(description = "종가 또는 현재가", example = "73500")
    private long closePrice;

    @Schema(description = "거래량", example = "152300")
    private long volume;
}
