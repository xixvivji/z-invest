package com.ssafy.backend.domain.account.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "이체 한도 변경 요청")
public class UpdateTransferLimitRequest extends AccountRequest {

    @NotBlank
    @Schema(description = "1회 이체 한도", example = "1000000")
    private String oneTimeTransferLimit;

    @NotBlank
    @Schema(description = "1일 이체 한도", example = "5000000")
    private String dailyTransferLimit;
}
