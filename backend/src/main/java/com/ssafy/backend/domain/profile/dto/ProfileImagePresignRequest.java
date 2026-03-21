package com.ssafy.backend.domain.profile.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ProfileImagePresignRequest(
        @NotBlank
        String fileName,

        @NotBlank
        @Pattern(regexp = "image/(jpeg|png|webp)", message = "이미지 형식은 jpeg, png, webp만 허용합니다.")
        String contentType
) {
}
