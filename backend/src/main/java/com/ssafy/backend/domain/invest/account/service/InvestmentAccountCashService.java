package com.ssafy.backend.domain.invest.account.service;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.service.DemandDepositService;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.invest.account.entity.InvestmentAccount;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class InvestmentAccountCashService {

    private final AppUserResolver appUserResolver;
    private final InvestmentAccountService investmentAccountService;
    private final DemandDepositService demandDepositService;

    @Transactional
    public InvestmentAccount deposit(String userId, long amount, String accountPin) {
        AppUser appUser = appUserResolver.resolve(userId);
        InvestmentAccount investmentAccount = investmentAccountService.getDefaultInvestmentAccount(appUser);
        Account cashAccount = requireLinkedCashAccount(investmentAccount);
        verifyCashAccountPin(cashAccount, accountPin);

        log.info(
                "Investment cash deposit requested: appUserId={}, investmentAccountNo={}, cashAccountNo={}, amount={}",
                appUser.getId(),
                investmentAccount.getInvestmentAccountNo(),
                cashAccount.getAccountNo(),
                amount
        );

        Map<String, Object> response = demandDepositService.withdraw(
                cashAccount.getUserKey(),
                cashAccount.getAccountNo(),
                String.valueOf(amount),
                buildSummary("INVESTMENT_DEPOSIT", investmentAccount.getInvestmentAccountNo())
        );
        validateFinanceResponse(response, "deposit");
        investmentAccountService.increaseCashBalance(investmentAccount, amount);
        return investmentAccount;
    }

    @Transactional
    public InvestmentAccount withdraw(String userId, long amount, String accountPin) {
        AppUser appUser = appUserResolver.resolve(userId);
        InvestmentAccount investmentAccount = investmentAccountService.getDefaultInvestmentAccount(appUser);
        Account cashAccount = requireLinkedCashAccount(investmentAccount);
        verifyCashAccountPin(cashAccount, accountPin);

        log.info(
                "Investment cash withdraw requested: appUserId={}, investmentAccountNo={}, cashAccountNo={}, amount={}",
                appUser.getId(),
                investmentAccount.getInvestmentAccountNo(),
                cashAccount.getAccountNo(),
                amount
        );

        if (investmentAccount.getCashBalance() < amount) {
            throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "Investment account cash balance is insufficient.");
        }

        Map<String, Object> response = demandDepositService.deposit(
                cashAccount.getUserKey(),
                cashAccount.getAccountNo(),
                String.valueOf(amount),
                buildSummary("INVESTMENT_WITHDRAW", investmentAccount.getInvestmentAccountNo())
        );
        validateFinanceResponse(response, "withdraw");
        investmentAccountService.decreaseCashBalance(investmentAccount, amount);
        return investmentAccount;
    }

    private Account requireLinkedCashAccount(InvestmentAccount investmentAccount) {
        Account cashAccount = investmentAccount.getCashAccount();
        if (cashAccount == null) {
            throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "Linked cash account is required.");
        }
        return cashAccount;
    }

    @SuppressWarnings("unchecked")
    private void verifyCashAccountPin(Account cashAccount, String accountPin) {
        Map<String, Object> response = demandDepositService.verifyAccountPin(
                cashAccount.getUserKey(),
                cashAccount.getAccountNo(),
                accountPin
        );
        Object verified = response.get("verified");
        if (!(verified instanceof Boolean) || !((Boolean) verified)) {
            throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "계좌 비밀번호가 올바르지 않습니다.");
        }
    }

    @SuppressWarnings("unchecked")
    private void validateFinanceResponse(Map<String, Object> response, String actionLabel) {
        Object headerObj = response == null ? null : response.get("Header");
        if (!(headerObj instanceof Map<?, ?> header)) {
            throw BusinessException.of(ErrorCode.SERVICE_UNAVAILABLE, "Finance " + actionLabel + " response is invalid.");
        }

        Object responseCode = header.get("responseCode");
        if ("H0000".equals(responseCode)) {
            return;
        }

        String responseMessage = header.get("responseMessage") == null
                ? "Finance " + actionLabel + " request failed."
                : header.get("responseMessage").toString();
        throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, responseMessage);
    }

    private String buildSummary(String action, String investmentAccountNo) {
        return String.format("%s %s", action, investmentAccountNo);
    }
}
