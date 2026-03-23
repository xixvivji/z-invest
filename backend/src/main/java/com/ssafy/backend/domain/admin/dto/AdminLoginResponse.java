package com.ssafy.backend.domain.admin.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "관리자 로그인 응답")
public class AdminLoginResponse {
    @Schema(description = "JWT access token")
    private String token;

    @Schema(description = "관리자 ID", example = "1")
    private Long adminId;

    @Schema(description = "관리자 이메일", example = "admin@zinvest.com")
    private String email;

    @Schema(description = "관리자 이름", example = "관리자")
    private String name;
}
