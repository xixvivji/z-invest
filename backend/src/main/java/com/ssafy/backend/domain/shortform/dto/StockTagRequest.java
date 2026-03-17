package com.ssafy.backend.domain.shortform.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "종목 태그")
public class StockTagRequest {

    @NotBlank
    @Schema(description = "종목 티커", example = "005930")
    private String stockTicker;

    @NotBlank
    @Schema(description = "종목명", example = "삼성전자")
    private String stockName;

    @NotBlank
    @Schema(description = "시장 구분", example = "KOSPI")
    private String market;
}
