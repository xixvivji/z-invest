package com.ssafy.backend.domain.invest.favorite.dto;

import com.ssafy.backend.domain.invest.favorite.entity.FavoriteStock;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "관심종목 응답 정보")
public class FavoriteStockResponse {

    @Schema(description = "관심종목 ID", example = "1")
    private Long favoriteId;

    @Schema(description = "종목코드", example = "005930")
    private String stockCode;

    @Schema(description = "종목명", example = "삼성전자")
    private String stockName;

    @Schema(description = "시장 구분", example = "KOSPI")
    private String market;

    @Schema(description = "업종명", example = "전기전자")
    private String sector;

    @Schema(description = "관심종목 추가 시각", example = "2026-03-15T10:30:00")
    private LocalDateTime addedAt;

    @Schema(description = "현재가", example = "72100")
    private long currentPrice;

    @Schema(description = "전일 대비 가격", example = "1200")
    private long changePrice;

    @Schema(description = "전일 대비 등락률", example = "1.69")
    private double changeRate;

    @Schema(description = "등락 방향", example = "UP")
    private String changeDirection;

    @Schema(description = "시세 데이터 출처", example = "KIS")
    private String priceSource;

    public static FavoriteStockResponse from(FavoriteStock favoriteStock, StockPriceResponse priceResponse) {
        return FavoriteStockResponse.builder()
                .favoriteId(favoriteStock.getId())
                .stockCode(favoriteStock.getStock().getCode())
                .stockName(favoriteStock.getStock().getName())
                .market(favoriteStock.getStock().getMarket().name())
                .sector(favoriteStock.getStock().getSector())
                .addedAt(favoriteStock.getCreatedAt())
                .currentPrice(priceResponse.getCurrentPrice())
                .changePrice(priceResponse.getChangePrice())
                .changeRate(priceResponse.getChangeRate())
                .changeDirection(priceResponse.getChangeDirection())
                .priceSource(priceResponse.getSource())
                .build();
    }
}
