package com.ssafy.backend.domain.invest.order.dto;

import com.ssafy.backend.domain.invest.order.entity.OrderSide;
import com.ssafy.backend.domain.invest.order.entity.OrderType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "주식 주문 생성 요청")
public class StockOrderCreateRequest {

    @NotNull
    @Schema(description = "주문 방향", example = "BUY")
    private OrderSide side;

    @NotNull
    @Schema(description = "주문 타입", example = "MARKET")
    private OrderType orderType;

    @Min(1)
    @Schema(description = "주문 수량", example = "3")
    private long quantity;

    @Schema(description = "지정가 주문일 때 사용하는 요청 가격", example = "72100", nullable = true)
    private Long price;
}
