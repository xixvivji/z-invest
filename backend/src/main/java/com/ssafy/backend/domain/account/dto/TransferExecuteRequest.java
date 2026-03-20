package com.ssafy.backend.domain.account.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TransferExecuteRequest {

    @NotBlank
    private String withdrawalAccountNo;

    @NotBlank
    private String depositAccountNo;

    @NotBlank
    private String transactionBalance;

    private String depositTransactionSummary;

    private String withdrawalTransactionSummary;

    @NotBlank
    @Pattern(regexp = "\\d{4}")
    private String accountPin;
}
