package com.ssafy.backend.domain.invest.order.dto;

import com.ssafy.backend.domain.invest.order.entity.StockOrderExecution;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class StockOrderExecutionResponse {
    private Long executionId;
    private Long orderId;
    private String stockCode;
    private String stockName;
    private String side;
    private String orderType;
    private long quantity;
    private long price;
    private long amount;
    private String externalExecutionId;
    private String message;
    private String executedAt;

    public static StockOrderExecutionResponse from(StockOrderExecution execution) {
        return StockOrderExecutionResponse.builder()
                .executionId(execution.getId())
                .orderId(execution.getStockOrder().getId())
                .stockCode(execution.getStockOrder().getStock().getCode())
                .stockName(execution.getStockOrder().getStock().getName())
                .side(execution.getStockOrder().getSide().name())
                .orderType(execution.getStockOrder().getOrderType().name())
                .quantity(execution.getQuantity())
                .price(execution.getPrice())
                .amount(execution.getAmount())
                .externalExecutionId(execution.getExternalExecutionId())
                .message(execution.getMessage())
                .executedAt(execution.getExecutedAt().toString())
                .build();
    }
}
