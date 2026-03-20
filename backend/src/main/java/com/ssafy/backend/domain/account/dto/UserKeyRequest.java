package com.ssafy.backend.domain.account.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "userKey 요청")
public class UserKeyRequest {

    @NotBlank
    @Schema(description = "금융망 userKey", example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
    private String userKey;
}
