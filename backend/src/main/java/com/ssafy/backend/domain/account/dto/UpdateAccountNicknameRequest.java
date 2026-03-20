package com.ssafy.backend.domain.account.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "계좌 별칭 변경 요청")
public class UpdateAccountNicknameRequest extends UserKeyRequest {

    @NotBlank
    @Schema(description = "새 계좌 별칭", example = "생활비 통장")
    private String accountName;
}
