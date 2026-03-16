package com.ssafy.backend.domain.invest.stockaccount.dto;

import com.ssafy.backend.domain.invest.order.entity.OrderSide;
import com.ssafy.backend.domain.invest.order.entity.OrderType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "그룹 주문 제안 생성 요청")
public class CreateGroupOrderProposalRequest {

    @NotBlank(message = "Stock code is required.")
    @Schema(description = "종목코드", example = "005930")
    private String stockCode;

    @NotNull(message = "Order side is required.")
    @Schema(description = "주문 방향", example = "BUY")
    private OrderSide side;

    @NotNull(message = "Order type is required.")
    @Schema(description = "주문 타입", example = "MARKET")
    private OrderType orderType;

    @Min(value = 1, message = "Quantity must be at least 1.")
    @Schema(description = "주문 수량", example = "3")
    private long quantity;

    @Schema(description = "지정가 주문일 때만 사용하는 가격", example = "72100", nullable = true)
    private Long price;

    @Schema(description = "제안 메모", example = "삼성전자 3주 매수 제안")
    private String note;
}
