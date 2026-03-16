package com.ssafy.backend.domain.invest.recent.dto;

import com.ssafy.backend.domain.invest.recent.entity.RecentViewedStock;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class RecentViewedStockResponse {
    private Long recentViewedId;
    private String stockCode;
    private String stockName;
    private String market;
    private String sector;
    private LocalDateTime lastViewedAt;
    private long viewCount;
    private long currentPrice;
    private long changePrice;
    private double changeRate;
    private String changeDirection;
    private String priceSource;

    public static RecentViewedStockResponse from(RecentViewedStock recentViewedStock, StockPriceResponse priceResponse) {
        return RecentViewedStockResponse.builder()
                .recentViewedId(recentViewedStock.getId())
                .stockCode(recentViewedStock.getStock().getCode())
                .stockName(recentViewedStock.getStock().getName())
                .market(recentViewedStock.getStock().getMarket().name())
                .sector(recentViewedStock.getStock().getSector())
                .lastViewedAt(recentViewedStock.getLastViewedAt())
                .viewCount(recentViewedStock.getViewCount())
                .currentPrice(priceResponse.getCurrentPrice())
                .changePrice(priceResponse.getChangePrice())
                .changeRate(priceResponse.getChangeRate())
                .changeDirection(priceResponse.getChangeDirection())
                .priceSource(priceResponse.getSource())
                .build();
    }
}
