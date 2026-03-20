package com.ssafy.backend.domain.account.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "개인 계좌 개설 요청")
public class CreateDemandDepositAccountRequest {

    @NotBlank
    @Schema(description = "금융망 userKey", example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
    private String userKey;

    @Schema(description = "상품 고유 번호. 비우면 기본 상품을 사용합니다.", example = "999-1-b1a1b45d31ca4c")
    private String accountTypeUniqueNo;

    @NotBlank
    @Schema(description = "우리 서비스에서 표시할 계좌 별칭", example = "내 생활비 통장")
    private String accountName;

    @NotBlank
    @Pattern(regexp = "\\d{4}")
    @Schema(description = "우리 서비스용 4자리 계좌 비밀번호", example = "1234")
    private String accountPin;
}
