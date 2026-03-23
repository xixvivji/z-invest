package com.ssafy.backend.domain.invest.order.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "미체결 주문 수정 요청")
public class StockOrderUpdateRequest {

    @Min(1)
    @Schema(description = "수정할 주문 수량", example = "3")
    private long quantity;

    @Schema(description = "수정할 지정가. 시장가 주문은 null", example = "72100", nullable = true)
    private Long price;
}
