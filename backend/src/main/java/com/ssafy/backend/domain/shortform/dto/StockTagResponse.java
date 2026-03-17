package com.ssafy.backend.domain.shortform.dto;

import com.ssafy.backend.domain.shortform.entity.ShortformStock;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "종목 태그 응답")
public class StockTagResponse {

    @Schema(description = "종목 티커", example = "005930")
    private String stockTicker;

    @Schema(description = "종목명", example = "삼성전자")
    private String stockName;

    @Schema(description = "시장 구분", example = "KOSPI")
    private String market;

    public static StockTagResponse from(ShortformStock stock) {
        return StockTagResponse.builder()
                .stockTicker(stock.getStockTicker())
                .stockName(stock.getStockName())
                .market(stock.getMarket())
                .build();
    }
}
