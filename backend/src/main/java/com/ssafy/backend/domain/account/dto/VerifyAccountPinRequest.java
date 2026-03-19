package com.ssafy.backend.domain.account.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "계좌 비밀번호 검증 요청")
public class VerifyAccountPinRequest {

    @NotBlank
    @Schema(description = "금융망 userKey", example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
    private String userKey;

    @NotBlank
    @Pattern(regexp = "\\d{4}")
    @Schema(description = "검증할 4자리 계좌 비밀번호", example = "1234")
    private String accountPin;
}
