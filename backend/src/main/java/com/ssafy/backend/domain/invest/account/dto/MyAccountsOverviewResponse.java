package com.ssafy.backend.domain.invest.account.dto;

import com.ssafy.backend.domain.account.dto.AccountSummaryResponse;
import java.util.List;
import lombok.Builder;

@Builder
public record MyAccountsOverviewResponse(
        List<AccountSummaryResponse> cashAccounts,
        InvestmentAccountResponse investmentAccount
) {
}
