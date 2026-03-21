package com.ssafy.backend.domain.group.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

public record InvestVoteConfirmRequest(
        @Schema(description = "확정 처리하는 사용자 userKey", example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
        @NotBlank(message = "userKey는 필수입니다.")
        String userKey,

        @Schema(description = "실행 확정 여부", example = "true")
        boolean confirmed
) {
}
