package com.ssafy.backend.domain.account.service;

import com.ssafy.backend.domain.account.client.SsafyDemandDepositClient;
import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.entity.enums.AccountType;
import com.ssafy.backend.domain.account.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class DemandDepositService {

    private final SsafyDemandDepositClient client;
    private final AccountRepository accountRepository;

    // ============================================================
    // 1. 상품 등록
    // ============================================================
    public Map<String, Object> createProduct(String bankCode, String accountName, String accountDescription) {
        return client.createProduct(bankCode, accountName, accountDescription);
    }

    // ============================================================
    // 2. 상품 조회
    // ============================================================
    public Map<String, Object> listProducts() {
        return client.listProducts();
    }

    // ============================================================
    // 3. 계좌 생성 → 성공 시 accountNo DB 저장
    // ============================================================
    @Transactional
    public Map<String, Object> createAccount(String userKey, String accountTypeUniqueNo) {
        // 개인 계좌 1인 1개 제한
        if (accountRepository.countByUserKeyAndAccountType(userKey, AccountType.PERSONAL) > 0) {
            log.warn("개인 계좌 중복 생성 시도 차단: userKey={}", userKey);
            return Map.of(
                "responseCode", "E_DUPLICATE",
                "responseMessage", "개인 계좌는 1인 1개만 생성할 수 있습니다."
            );
        }

        Map<String, Object> response = client.createAccount(userKey, accountTypeUniqueNo);

        if (client.isSuccess(response)) {
            saveAccountFromResponse(response, userKey);
        }

        return response;
    }

    // ============================================================
    // 4. 계좌 목록 조회
    // ============================================================
    public Map<String, Object> listAccounts(String userKey) {
        return client.listAccounts(userKey);
    }

    /** 로컬 DB에 저장된 내 계좌 목록 */
    public List<Account> listLocalAccounts(String userKey) {
        return accountRepository.findAllByUserKey(userKey);
    }

    // ============================================================
    // 5~14. 나머지 API는 SSAFY에 그대로 위임
    // ============================================================
    public Map<String, Object> getAccount(String userKey, String accountNo) {
        return client.getAccount(userKey, accountNo);
    }

    public Map<String, Object> getAccountHolder(String userKey, String accountNo) {
        return client.getAccountHolder(userKey, accountNo);
    }

    public Map<String, Object> getBalance(String userKey, String accountNo) {
        return client.getBalance(userKey, accountNo);
    }

    public Map<String, Object> withdraw(String userKey, String accountNo,
                                        String transactionBalance, String transactionSummary) {
        return client.withdraw(userKey, accountNo, transactionBalance, transactionSummary);
    }

    public Map<String, Object> deposit(String userKey, String accountNo,
                                       String transactionBalance, String transactionSummary) {
        return client.deposit(userKey, accountNo, transactionBalance, transactionSummary);
    }

    public Map<String, Object> transfer(String userKey,
                                        String depositAccountNo, String withdrawalAccountNo,
                                        String transactionBalance,
                                        String depositTransactionSummary,
                                        String withdrawalTransactionSummary) {
        return client.transfer(userKey, depositAccountNo, withdrawalAccountNo,
                transactionBalance, depositTransactionSummary, withdrawalTransactionSummary);
    }

    public Map<String, Object> updateTransferLimit(String userKey, String accountNo,
                                                    String oneTimeTransferLimit, String dailyTransferLimit) {
        return client.updateTransferLimit(userKey, accountNo, oneTimeTransferLimit, dailyTransferLimit);
    }

    public Map<String, Object> getTransactionHistory(String userKey, String accountNo,
                                                      String startDate, String endDate,
                                                      String transactionType, String orderByType) {
        return client.getTransactionHistory(userKey, accountNo, startDate, endDate, transactionType, orderByType);
    }

    public Map<String, Object> getTransactionHistorySingle(String userKey, String accountNo,
                                                            String transactionUniqueNo) {
        return client.getTransactionHistorySingle(userKey, accountNo, transactionUniqueNo);
    }

    @Transactional
    public Map<String, Object> closeAccount(String userKey, String accountNo, String refundAccountNo) {
        // 잔액 확인 — 잔액이 있는데 환급 계좌번호가 없으면 커스텀 에러 반환
        Map<String, Object> balanceResponse = client.getBalance(userKey, accountNo);
        if (client.isSuccess(balanceResponse)) {
            long balance = extractBalance(balanceResponse);
            if (balance > 0 && (refundAccountNo == null || refundAccountNo.isBlank())) {
                log.warn("잔액 있는 계좌 해지 시도 차단: accountNo={}, balance={}", accountNo, balance);
                return Map.of(
                    "responseCode", "E_BALANCE_REMAIN",
                    "responseMessage", "계좌에 잔액(" + balance + "원)이 남아있습니다. 환급받을 계좌번호를 입력해주세요."
                );
            }
        }

        Map<String, Object> response = client.closeAccount(userKey, accountNo, refundAccountNo);

        // SSAFY에서 해지 성공 시 로컬 DB에서도 삭제
        if (client.isSuccess(response)) {
            accountRepository.findByAccountNo(accountNo)
                    .ifPresent(account -> {
                        accountRepository.delete(account);
                        log.info("계좌 DB 삭제 완료: accountNo={}, userKey={}", accountNo, userKey);
                    });
        }

        return response;
    }

    @SuppressWarnings("unchecked")
    private long extractBalance(Map<String, Object> balanceResponse) {
        try {
            Object rec = client.getRec(balanceResponse);
            if (rec instanceof Map<?, ?> recMap) {
                Object balance = ((Map<String, Object>) recMap).get("accountBalance");
                if (balance != null) return Long.parseLong(balance.toString());
            }
        } catch (NumberFormatException e) {
            log.warn("잔액 파싱 실패: {}", e.getMessage());
        }
        return 0;
    }

    // ============================================================
    // 내부 유틸
    // ============================================================

    @SuppressWarnings("unchecked")
    private void saveAccountFromResponse(Map<String, Object> response, String userKey) {
        Object rec = client.getRec(response);
        if (!(rec instanceof Map)) return;

        Map<String, Object> recMap = (Map<String, Object>) rec;
        String accountNo = str(recMap, "accountNo");
        if (accountNo == null) return;

        Account account = accountRepository.findByAccountNo(accountNo)
                .orElse(new Account());

        account.setAccountNo(accountNo);
        account.setAccountTypeUniqueNo(str(recMap, "accountTypeUniqueNo"));
        account.setBankCode(str(recMap, "bankCode"));
        account.setAccountName(str(recMap, "accountName"));
        account.setCurrency(str(recMap, "currency"));
        account.setUserKey(userKey);
        account.setCreatedAt(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        if (account.getAccountType() == null) {
            account.setAccountType(AccountType.PERSONAL);
        }

        accountRepository.save(account);
        log.info("Account 저장 완료: accountNo={}, userKey={}", accountNo, userKey);
    }

    private String str(Map<String, Object> map, String key) {
        Object val = map.get(key);
        return val != null ? val.toString() : null;
    }
}
