package com.ssafy.backend.domain.group.dto;

import lombok.Builder;

@Builder
public record GroupHoldingSummaryResponse(
        String stockCode,
        String stockName,
        long quantity,
        long averagePrice,
        long currentPrice,
        long evaluationAmount,
        long purchaseAmount,
        long profitLoss,
        double profitRate,
        long changePrice,
        double changeRate,
        String changeDirection,
        int executionCount
) {
}
