package com.ssafy.backend.domain.aireport.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;

@Schema(description = "주문 전 AI 매매 리포트 생성 요청")
public record TradeReportRequest(
        @Schema(description = "종목 코드", example = "005930")
        @NotBlank
        String stockCode,

        @Schema(description = "매매 유형", example = "buy", allowableValues = {"buy", "sell"})
        @NotBlank
        @Pattern(regexp = "(?i)buy|sell")
        String tradeMode,

        @Schema(description = "주문 가격", example = "71500")
        @PositiveOrZero
        Long orderPrice,

        @Schema(description = "주문 수량", example = "3")
        @PositiveOrZero
        Integer quantity,

        @Schema(description = "포트폴리오 내 해당 종목 비중(0~1)", example = "0.32")
        @DecimalMin("0.0")
        @DecimalMax("1.0")
        Double holdingRatio,

        @Schema(description = "뉴스 캐시를 강제로 새로고침할지 여부", example = "false")
        boolean forceRefresh
) {
}
