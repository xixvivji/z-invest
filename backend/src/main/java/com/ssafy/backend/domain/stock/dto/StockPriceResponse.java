package com.ssafy.backend.domain.stock.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "현재가 응답")
public class StockPriceResponse {

    @Schema(description = "종목 코드", example = "005930")
    private String code;

    @Schema(description = "종목명", example = "Samsung Electronics")
    private String name;

    @Schema(description = "현재가", example = "73500")
    private long currentPrice;

    @Schema(description = "전일 대비 금액", example = "1200")
    private long changePrice;

    @Schema(description = "전일 대비 방향", example = "UP")
    private String changeDirection;

    @Schema(description = "전일 대비 등락률", example = "1.66")
    private double changeRate;

    @Schema(description = "시가", example = "72100")
    private long openPrice;

    @Schema(description = "고가", example = "73800")
    private long highPrice;

    @Schema(description = "저가", example = "72000")
    private long lowPrice;

    @Schema(description = "누적 거래량", example = "15432012")
    private long volume;

    @Schema(description = "데이터 출처", example = "KIS")
    private String source;

    @Schema(description = "조회 시각", example = "2026-03-14T18:30:00")
    private LocalDateTime asOf;
}
