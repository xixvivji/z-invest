package com.ssafy.backend.domain.invest.order.dto;

import com.ssafy.backend.domain.invest.order.entity.OrderSide;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "주문 생성 요청")
public class StockOrderCreateRequest {

    @NotNull
    @Schema(description = "주문 구분", example = "BUY")
    private OrderSide side;

    @Min(1)
    @Schema(description = "주문 수량", example = "3")
    private long quantity;

    @Min(1)
    @Schema(description = "주문 단가", example = "72100")
    private long price;
}
