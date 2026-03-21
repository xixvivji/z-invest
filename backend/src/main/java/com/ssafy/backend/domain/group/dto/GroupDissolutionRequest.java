package com.ssafy.backend.domain.group.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record GroupDissolutionRequest(
        @Schema(description = "모임 리더 userKey", example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
        @NotBlank(message = "leaderUserKey는 필수입니다.")
        String leaderUserKey,

        @Schema(description = "해산 투표 마감 일수", example = "3")
        @Min(value = 1, message = "deadlineDays는 1 이상이어야 합니다.")
        @Max(value = 7, message = "deadlineDays는 7 이하여야 합니다.")
        int deadlineDays
) {
}
