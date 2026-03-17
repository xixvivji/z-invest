package com.ssafy.backend.domain.invest.order.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class StockOrderPreviewResponse {
    private String stockCode;
    private String stockName;
    private String side;
    private String orderType;
    private long quantity;
    private Long requestedPrice;
    private long estimatedExecutionPrice;
    private long estimatedAmount;
    private long orderableCash;
    private boolean orderable;
    private String message;
}
