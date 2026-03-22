package com.ssafy.backend.domain.group.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

public record GroupImageUpdateRequest(
        @Schema(description = "그룹 리더 userKey", example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
        @NotBlank(message = "leaderUserKey is required.")
        String leaderUserKey,

        @Schema(description = "업로드 완료된 그룹 이미지 S3 key", example = "group-images/2/example.jpg")
        @NotBlank(message = "imageKey is required.")
        String imageKey
) {
}
