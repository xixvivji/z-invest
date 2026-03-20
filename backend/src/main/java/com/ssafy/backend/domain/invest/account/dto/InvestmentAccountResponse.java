package com.ssafy.backend.domain.invest.account.dto;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.invest.account.entity.InvestmentAccount;
import lombok.Builder;

@Builder
public record InvestmentAccountResponse(
        Long id,
        String investmentAccountNo,
        String investmentAccountName,
        long cashBalance,
        String status,
        Long linkedCashAccountId,
        String linkedCashAccountNo,
        String linkedCashAccountName
) {
    public static InvestmentAccountResponse from(InvestmentAccount investmentAccount) {
        Account cashAccount = investmentAccount.getCashAccount();
        return InvestmentAccountResponse.builder()
                .id(investmentAccount.getId())
                .investmentAccountNo(investmentAccount.getInvestmentAccountNo())
                .investmentAccountName(investmentAccount.getInvestmentAccountName())
                .cashBalance(investmentAccount.getCashBalance())
                .status(investmentAccount.getStatus() == null ? null : investmentAccount.getStatus().name())
                .linkedCashAccountId(cashAccount == null ? null : cashAccount.getId())
                .linkedCashAccountNo(cashAccount == null ? null : cashAccount.getAccountNo())
                .linkedCashAccountName(cashAccount == null ? null : cashAccount.getAccountName())
                .build();
    }
}
