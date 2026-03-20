package com.ssafy.backend.domain.profile.dto;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.invest.account.entity.InvestmentAccount;
import lombok.Builder;

@Builder
public record ProfileInvestmentAccountSummaryResponse(
        String investmentAccountNo,
        String investmentAccountName,
        long cashBalance,
        String status,
        String linkedCashAccountNo
) {
    public static ProfileInvestmentAccountSummaryResponse from(InvestmentAccount investmentAccount) {
        Account cashAccount = investmentAccount.getCashAccount();
        return ProfileInvestmentAccountSummaryResponse.builder()
                .investmentAccountNo(investmentAccount.getInvestmentAccountNo())
                .investmentAccountName(investmentAccount.getInvestmentAccountName())
                .cashBalance(investmentAccount.getCashBalance())
                .status(investmentAccount.getStatus() == null ? null : investmentAccount.getStatus().name())
                .linkedCashAccountNo(cashAccount == null ? null : cashAccount.getAccountNo())
                .build();
    }
}
