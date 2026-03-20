package com.ssafy.backend.domain.invest.account.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class InvestmentAccountCashRequest {
    @Positive
    private long amount;

    @NotBlank
    private String accountPin;
}
