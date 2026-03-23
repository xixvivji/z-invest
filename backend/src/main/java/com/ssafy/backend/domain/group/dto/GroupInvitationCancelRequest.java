package com.ssafy.backend.domain.group.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

public record GroupInvitationCancelRequest(
        @Schema(description = "초대를 취소할 그룹 리더의 userKey", example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
        @NotBlank(message = "leaderUserKey는 필수입니다.")
        String leaderUserKey
) {
}
