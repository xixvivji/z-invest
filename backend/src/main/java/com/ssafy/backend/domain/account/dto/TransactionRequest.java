package com.ssafy.backend.domain.account.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "입출금 요청")
public class TransactionRequest extends AccountRequest {

    @NotBlank
    @Schema(description = "거래 금액", example = "10000")
    private String transactionBalance;

    @NotBlank
    @Schema(description = "거래 메모", example = "용돈")
    private String transactionSummary;
}
