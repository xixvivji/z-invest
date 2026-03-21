package com.ssafy.backend.domain.group.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

public record GroupDissolutionVoteRequest(
        @Schema(description = "투표하는 사용자 userKey", example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
        @NotBlank(message = "userKey는 필수입니다.")
        String userKey,

        @Schema(description = "찬성 여부", example = "true")
        boolean agreed
) {
}
