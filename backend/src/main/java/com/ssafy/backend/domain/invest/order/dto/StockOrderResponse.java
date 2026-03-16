package com.ssafy.backend.domain.invest.order.dto;

import com.ssafy.backend.domain.invest.order.entity.StockOrder;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class StockOrderResponse {
    private Long orderId;
    private String stockCode;
    private String stockName;
    private String side;
    private String status;
    private String source;
    private long quantity;
    private long price;
    private long amount;
    private long executedQuantity;
    private long executedPrice;
    private String externalOrderId;
    private String message;
    private String orderedAt;
    private String executedAt;

    public static StockOrderResponse from(StockOrder order) {
        return StockOrderResponse.builder()
                .orderId(order.getId())
                .stockCode(order.getStock().getCode())
                .stockName(order.getStock().getName())
                .side(order.getSide().name())
                .status(order.getStatus().name())
                .source(order.getSource() == null ? null : order.getSource().name())
                .quantity(order.getQuantity())
                .price(order.getPrice())
                .amount(order.getAmount())
                .executedQuantity(order.getExecutedQuantity())
                .executedPrice(order.getExecutedPrice())
                .externalOrderId(order.getExternalOrderId())
                .message(order.getMessage())
                .orderedAt(order.getOrderedAt().toString())
                .executedAt(order.getExecutedAt() == null ? null : order.getExecutedAt().toString())
                .build();
    }
}
