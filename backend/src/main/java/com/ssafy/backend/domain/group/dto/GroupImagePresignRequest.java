package com.ssafy.backend.domain.group.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record GroupImagePresignRequest(
        @Schema(description = "원본 파일명", example = "cover.jpg")
        @NotBlank(message = "fileName은 필수입니다.")
        String fileName,

        @Schema(description = "이미지 content type", example = "image/jpeg")
        @NotBlank(message = "contentType은 필수입니다.")
        @Pattern(regexp = "image/(jpeg|png|webp)", message = "이미지 형식은 jpeg, png, webp만 허용합니다.")
        String contentType
) {
}
