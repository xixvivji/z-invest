package com.ssafy.backend.domain.invest.holding.dto;

import com.ssafy.backend.domain.invest.holding.entity.Holding;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class HoldingResponse {
    private Long holdingId;
    private String stockCode;
    private String stockName;
    private String market;
    private long quantity;
    private long averagePrice;
    private long currentPrice;
    private long evaluationAmount;
    private long purchaseAmount;
    private long profitLoss;
    private double profitRate;
    private long changePrice;
    private double changeRate;
    private String changeDirection;

    public static HoldingResponse from(Holding holding, StockPriceResponse priceResponse) {
        long quantity = holding.getQuantity();
        long evaluationAmount = priceResponse.getCurrentPrice() * quantity;
        long purchaseAmount = holding.getAveragePrice() * quantity;
        long profitLoss = evaluationAmount - purchaseAmount;
        double profitRate = purchaseAmount == 0L ? 0.0 : (profitLoss * 100.0) / purchaseAmount;

        return HoldingResponse.builder()
                .holdingId(holding.getId())
                .stockCode(holding.getStock().getCode())
                .stockName(holding.getStock().getName())
                .market(holding.getStock().getMarket().name())
                .quantity(quantity)
                .averagePrice(holding.getAveragePrice())
                .currentPrice(priceResponse.getCurrentPrice())
                .evaluationAmount(evaluationAmount)
                .purchaseAmount(purchaseAmount)
                .profitLoss(profitLoss)
                .profitRate(profitRate)
                .changePrice(priceResponse.getChangePrice())
                .changeRate(priceResponse.getChangeRate())
                .changeDirection(priceResponse.getChangeDirection())
                .build();
    }
}
