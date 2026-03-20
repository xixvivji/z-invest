package com.ssafy.backend.domain.invest.account.service;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.invest.account.entity.InvestmentAccount;
import com.ssafy.backend.domain.invest.account.entity.InvestmentAccountStatus;
import com.ssafy.backend.domain.invest.account.repository.InvestmentAccountRepository;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class InvestmentAccountService {

    private final InvestmentAccountRepository investmentAccountRepository;

    @Transactional(readOnly = true)
    public InvestmentAccount getDefaultInvestmentAccount(AppUser appUser) {
        return investmentAccountRepository.findByAppUser(appUser)
                .orElseThrow(() -> BusinessException.of(
                        ErrorCode.UNPROCESSABLE_ENTITY,
                        "Create a PERSONAL cash account first."
                ));
    }

    @Transactional(readOnly = true)
    public Optional<InvestmentAccount> findDefaultInvestmentAccount(AppUser appUser) {
        return investmentAccountRepository.findByAppUser(appUser);
    }

    @Transactional
    public InvestmentAccount createOrLinkPersonalAccount(AppUser appUser, Account cashAccount) {
        return investmentAccountRepository.findByAppUser(appUser)
                .map(existing -> updateLinkedCashAccount(existing, cashAccount))
                .orElseGet(() -> investmentAccountRepository.save(
                        InvestmentAccount.builder()
                                .appUser(appUser)
                                .cashAccount(cashAccount)
                                .investmentAccountNo(generateInvestmentAccountNo(appUser, cashAccount))
                                .investmentAccountName(defaultName(appUser))
                                .status(InvestmentAccountStatus.ACTIVE)
                                .build()
                ));
    }

    @Transactional
    public InvestmentAccount increaseCashBalance(InvestmentAccount investmentAccount, long amount) {
        investmentAccount.setCashBalance(investmentAccount.getCashBalance() + amount);
        return investmentAccountRepository.save(investmentAccount);
    }

    @Transactional
    public InvestmentAccount decreaseCashBalance(InvestmentAccount investmentAccount, long amount) {
        if (investmentAccount.getCashBalance() < amount) {
            throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "Investment account cash balance is insufficient.");
        }
        investmentAccount.setCashBalance(investmentAccount.getCashBalance() - amount);
        return investmentAccountRepository.save(investmentAccount);
    }

    private InvestmentAccount updateLinkedCashAccount(InvestmentAccount existing, Account cashAccount) {
        existing.setCashAccount(cashAccount);
        if (existing.getInvestmentAccountNo() == null || existing.getInvestmentAccountNo().isBlank()) {
            existing.setInvestmentAccountNo(generateInvestmentAccountNo(existing.getAppUser(), cashAccount));
        }
        if (existing.getInvestmentAccountName() == null || existing.getInvestmentAccountName().isBlank()) {
            existing.setInvestmentAccountName(defaultName(existing.getAppUser()));
        }
        if (existing.getStatus() == null) {
            existing.setStatus(InvestmentAccountStatus.ACTIVE);
        }
        return investmentAccountRepository.save(existing);
    }

    private String generateInvestmentAccountNo(AppUser appUser, Account cashAccount) {
        String cashAccountSuffix = cashAccount.getAccountNo() == null || cashAccount.getAccountNo().length() < 4
                ? "0000"
                : cashAccount.getAccountNo().substring(cashAccount.getAccountNo().length() - 4);
        return "INV-" + appUser.getId() + "-" + cashAccountSuffix;
    }

    private String defaultName(AppUser appUser) {
        return appUser.getName() + " 투자계좌";
    }
}
