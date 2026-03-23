package com.ssafy.backend.domain.invest.order.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "주문 취소 응답")
public class StockOrderCancelResponse {
    @Schema(description = "취소된 주문 ID", example = "15")
    private Long orderId;

    @Schema(description = "취소 후 주문 상태", example = "CANCELED")
    private String status;

    @Schema(description = "응답 메시지", example = "주문이 취소되었습니다.")
    private String message;
}
