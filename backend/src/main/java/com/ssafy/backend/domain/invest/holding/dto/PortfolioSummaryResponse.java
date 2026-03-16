package com.ssafy.backend.domain.invest.holding.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class PortfolioSummaryResponse {
    private int holdingCount;
    private long availableCash;
    private long orderableCash;
    private long totalEvaluationAmount;
    private long totalPurchaseAmount;
    private long totalAssetAmount;
    private long totalProfitLoss;
    private double totalProfitRate;
}
