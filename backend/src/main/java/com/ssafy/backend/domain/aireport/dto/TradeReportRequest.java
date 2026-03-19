package com.ssafy.backend.domain.aireport.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;

@Schema(description = "Generate an AI trade report for a stock order action.")
public record TradeReportRequest(
        @Schema(description = "Stock code", example = "005930")
        @NotBlank
        String stockCode,

        @Schema(description = "Trade mode", example = "buy", allowableValues = {"buy", "sell"})
        @NotBlank
        @Pattern(regexp = "(?i)buy|sell")
        String tradeMode,

        @Schema(description = "Requested order price", example = "71500")
        @PositiveOrZero
        Long orderPrice,

        @Schema(description = "Requested quantity", example = "3")
        @PositiveOrZero
        Integer quantity,

        @Schema(description = "Portfolio weight for this stock in [0,1]", example = "0.32")
        @DecimalMin("0.0")
        @DecimalMax("1.0")
        Double holdingRatio,

        @Schema(description = "Force refresh news cache", example = "false")
        boolean forceRefresh
) {
}
