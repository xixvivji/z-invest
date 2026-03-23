package com.ssafy.backend.domain.admin.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "관리자 로그인 요청")
public class AdminLoginRequest {

    @NotBlank
    @Schema(description = "관리자 아이디 또는 이메일", example = "admin@zinvest.com")
    private String id;

    @NotBlank
    @Schema(description = "관리자 비밀번호", example = "admin1234")
    private String password;
}
