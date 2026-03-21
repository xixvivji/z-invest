package com.ssafy.backend.domain.group.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

public record GroupInviteRequest(
        @Schema(description = "모임 리더 userKey", example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
        @NotBlank(message = "leaderUserKey는 필수입니다.")
        String leaderUserKey,

        @Schema(description = "초대할 사용자의 userId", example = "member@ssafy.io")
        @NotBlank(message = "inviteeUserId는 필수입니다.")
        String inviteeUserId
) {
}
