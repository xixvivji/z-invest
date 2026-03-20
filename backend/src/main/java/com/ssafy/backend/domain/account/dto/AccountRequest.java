package com.ssafy.backend.domain.account.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "계좌 요청")
public class AccountRequest extends UserKeyRequest {

    @NotBlank
    @Schema(description = "계좌번호", example = "1111222233334444")
    private String accountNo;
}
