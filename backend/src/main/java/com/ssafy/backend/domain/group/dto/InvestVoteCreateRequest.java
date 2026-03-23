package com.ssafy.backend.domain.group.dto;

import com.ssafy.backend.domain.invest.order.entity.OrderType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record InvestVoteCreateRequest(
        @Schema(description = "제안자 userKey", example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
        @NotBlank(message = "userKey는 필수입니다.")
        String userKey,

        @Schema(description = "투자 제안 제목", example = "삼성전자 추가 매수")
        @NotBlank(message = "title은 필수입니다.")
        String title,

        @Schema(description = "종목 코드", example = "005930")
        @NotBlank(message = "stockCode는 필수입니다.")
        String stockCode,

        @Schema(description = "종목명", example = "삼성전자")
        @NotBlank(message = "stockName은 필수입니다.")
        String stockName,

        @Schema(description = "투자 예산", example = "500000")
        @Min(value = 1, message = "amount는 1 이상이어야 합니다.")
        long amount,

        @Schema(description = "주문 방식", example = "MARKET")
        OrderType orderType,

        @Schema(description = "지정가 주문 가격", example = "70000")
        Long limitPrice,

        @Schema(description = "투자 제안 사유", example = "실적 개선 기대")
        String reason
) {
}
