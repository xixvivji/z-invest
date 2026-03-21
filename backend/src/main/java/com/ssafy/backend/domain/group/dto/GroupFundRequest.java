package com.ssafy.backend.domain.group.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record GroupFundRequest(
        @Schema(description = "입금할 사용자 userKey", example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
        @NotBlank(message = "userKey는 필수입니다.")
        String userKey,

        @Schema(description = "모임 계좌로 충전할 금액", example = "100000")
        @Min(value = 1, message = "amount는 1 이상이어야 합니다.")
        long amount
) {
}
