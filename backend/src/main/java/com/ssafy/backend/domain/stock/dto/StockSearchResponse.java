package com.ssafy.backend.domain.stock.dto;

import com.ssafy.backend.domain.stock.entity.Stock;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "종목 검색 결과")
public class StockSearchResponse {

    @Schema(description = "종목코드", example = "005930")
    private String code;

    @Schema(description = "종목명", example = "삼성전자")
    private String name;

    @Schema(description = "시장 구분", example = "KOSPI")
    private String market;

    @Schema(description = "업종명", example = "IT Hardware")
    private String sector;

    @Schema(description = "활성 종목 여부", example = "true")
    private boolean active;

    public static StockSearchResponse from(Stock stock) {
        return StockSearchResponse.builder()
                .code(stock.getCode())
                .name(stock.getName())
                .market(stock.getMarket().name())
                .sector(stock.getSector())
                .active(stock.isActive())
                .build();
    }
}
