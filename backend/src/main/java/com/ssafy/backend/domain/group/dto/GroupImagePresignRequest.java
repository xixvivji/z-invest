package com.ssafy.backend.domain.group.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record GroupImagePresignRequest(
        @NotBlank(message = "fileName은 필수입니다.")
        String fileName,

        @NotBlank(message = "contentType은 필수입니다.")
        @Pattern(regexp = "image/(jpeg|png|webp)", message = "이미지 형식은 jpeg, png, webp만 허용합니다.")
        String contentType
) {
}
