package com.ssafy.backend.domain.account.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "계좌 이체 요청")
public class TransferRequest {

    @NotBlank
    @Schema(description = "금융망 userKey", example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
    private String userKey;

    @NotBlank
    @Schema(description = "입금 계좌번호", example = "1234567890123456")
    private String depositAccountNo;

    @NotBlank
    @Schema(description = "출금 계좌번호", example = "1111222233334444")
    private String withdrawalAccountNo;

    @NotBlank
    @Schema(description = "이체 금액", example = "10000")
    private String transactionBalance;

    @Schema(description = "입금 거래 메모", example = "송금")
    private String depositTransactionSummary;

    @Schema(description = "출금 거래 메모", example = "송금")
    private String withdrawalTransactionSummary;

    @NotBlank
    @Pattern(regexp = "\\d{4}")
    @Schema(description = "출금 계좌 검증용 4자리 계좌 비밀번호", example = "1234")
    private String accountPin;
}
