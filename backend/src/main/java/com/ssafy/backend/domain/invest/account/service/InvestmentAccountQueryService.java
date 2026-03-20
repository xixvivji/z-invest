package com.ssafy.backend.domain.invest.account.service;

import com.ssafy.backend.domain.account.dto.AccountSummaryResponse;
import com.ssafy.backend.domain.account.service.DemandDepositService;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.auth.service.FinanceLinkService;
import com.ssafy.backend.domain.invest.account.dto.InvestmentAccountResponse;
import com.ssafy.backend.domain.invest.account.dto.MyAccountsOverviewResponse;
import com.ssafy.backend.domain.invest.account.entity.InvestmentAccount;
import com.ssafy.backend.domain.invest.account.repository.InvestmentAccountRepository;
import com.ssafy.backend.global.exception.NotFoundException;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class InvestmentAccountQueryService {

    private final AppUserResolver appUserResolver;
    private final FinanceLinkService financeLinkService;
    private final DemandDepositService demandDepositService;
    private final InvestmentAccountRepository investmentAccountRepository;

    @Transactional(readOnly = true)
    public MyAccountsOverviewResponse getMyAccountsOverview(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        String userKey = financeLinkService.getOrProvisionUserKey(appUser);
        List<AccountSummaryResponse> cashAccounts = demandDepositService.getAccountSummaries(userKey);
        InvestmentAccountResponse investmentAccount = investmentAccountRepository.findByAppUser(appUser)
                .map(InvestmentAccountResponse::from)
                .orElse(null);

        return MyAccountsOverviewResponse.builder()
                .cashAccounts(cashAccounts)
                .investmentAccount(investmentAccount)
                .build();
    }

    @Transactional(readOnly = true)
    public InvestmentAccountResponse getInvestmentAccount(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        InvestmentAccount investmentAccount = investmentAccountRepository.findByAppUser(appUser)
                .orElseThrow(() -> new NotFoundException("투자계좌 정보를 찾을 수 없습니다."));
        return InvestmentAccountResponse.from(investmentAccount);
    }
}
