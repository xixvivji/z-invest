package com.ssafy.backend.domain.account.service;

import com.ssafy.backend.domain.account.client.SsafyDemandDepositClient;
import com.ssafy.backend.domain.account.dto.AccountManagementResponse;
import com.ssafy.backend.domain.account.dto.AccountSummaryResponse;
import com.ssafy.backend.domain.account.dto.TransferLimitResponse;
import com.ssafy.backend.domain.account.dto.TransferCompletionResponse;
import com.ssafy.backend.domain.account.dto.TransferRecentRecipientResponse;
import com.ssafy.backend.domain.account.dto.TransferRecentTransactionResponse;
import com.ssafy.backend.domain.account.dto.TransferSetupResponse;
import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.entity.enums.AccountType;
import com.ssafy.backend.domain.account.repository.AccountRepository;
import com.ssafy.backend.domain.invest.account.service.InvestmentAccountService;
import com.ssafy.backend.domain.member.entity.Member;
import com.ssafy.backend.domain.member.repository.MemberRepository;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class DemandDepositService {

    private static final String INITIAL_DEPOSIT_AMOUNT = "5000000";
    private static final String INITIAL_DEPOSIT_SUMMARY = "SSAFY";

    private final SsafyDemandDepositClient client;
    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final MemberRepository memberRepository;
    private final InvestmentAccountService investmentAccountService;

    public Map<String, Object> createProduct(String bankCode, String accountName, String accountDescription) {
        return client.createProduct(bankCode, accountName, accountDescription);
    }

    public Map<String, Object> listProducts() {
        return client.listProducts();
    }

    @Transactional
    public Map<String, Object> createAccount(
            String userKey,
            String accountTypeUniqueNo,
            String accountPin,
            String accountName
    ) {
        if (accountRepository.countByUserKeyAndAccountType(userKey, AccountType.PERSONAL) > 0) {
            log.warn("Duplicate personal account creation blocked: userKey={}", userKey);
            return Map.of(
                    "responseCode", "E_DUPLICATE",
                    "responseMessage", "개인 계좌는 1인 1계좌만 개설할 수 있습니다."
            );
        }

        validateAccountPin(accountPin);
        String encodedPin = passwordEncoder.encode(accountPin);
        Map<String, Object> response = client.createAccount(userKey, accountTypeUniqueNo);

        if (client.isSuccess(response)) {
            Account savedAccount = saveAccountFromResponse(
                    response,
                    userKey,
                    accountTypeUniqueNo,
                    encodedPin,
                    accountName
            );
            grantInitialDeposit(userKey, savedAccount);
        }

        return response;
    }

    public Map<String, Object> listAccounts(String userKey) {
        return client.listAccounts(userKey);
    }

    public List<Account> listLocalAccounts(String userKey) {
        return accountRepository.findAllByUserKey(userKey);
    }

    public List<AccountSummaryResponse> getAccountSummaries(String userKey) {
        return accountRepository.findAllByUserKey(userKey).stream()
                .map(account -> AccountSummaryResponse.builder()
                        .id(account.getId())
                        .accountNo(account.getAccountNo())
                        .accountName(account.getAccountName())
                        .accountType(account.getAccountType().name())
                        .currency(account.getCurrency())
                        .balance(loadBalance(userKey, account.getAccountNo()))
                        .build())
                .toList();
    }

    public AccountManagementResponse getAccountManagement(String userKey, String accountNo) {
        Account account = getOwnedAccount(userKey, accountNo);

        return AccountManagementResponse.builder()
                .id(account.getId())
                .accountNo(account.getAccountNo())
                .maskedAccountNo(maskAccountNo(account.getAccountNo()))
                .accountName(account.getAccountName())
                .accountType(account.getAccountType().name())
                .currency(account.getCurrency())
                .balance(loadBalance(userKey, accountNo))
                .build();
    }

    @SuppressWarnings("unchecked")
    public TransferLimitResponse getTransferLimit(String userKey, String accountNo) {
        Account account = getOwnedAccount(userKey, accountNo);
        Map<String, Object> response = client.getAccount(userKey, accountNo);
        Object rec = client.getRec(response);

        String oneTimeTransferLimit = "";
        String dailyTransferLimit = "";
        if (rec instanceof Map<?, ?> rawMap) {
            Map<String, Object> recMap = (Map<String, Object>) rawMap;
            oneTimeTransferLimit = firstString(
                    recMap,
                    "oneTimeTransferLimit",
                    "singleTransactionLimit",
                    "perTransactionLimit",
                    "onceTransferLimit"
            );
            dailyTransferLimit = firstString(
                    recMap,
                    "dailyTransferLimit",
                    "oneDayTransferLimit",
                    "dayTransferLimit"
            );
        }

        return TransferLimitResponse.builder()
                .accountNo(account.getAccountNo())
                .accountName(account.getAccountName())
                .oneTimeTransferLimit(oneTimeTransferLimit == null ? "" : oneTimeTransferLimit)
                .dailyTransferLimit(dailyTransferLimit == null ? "" : dailyTransferLimit)
                .build();
    }

    @Transactional
    public AccountManagementResponse updateAccountNickname(String userKey, String accountNo, String accountName) {
        Account account = getOwnedAccount(userKey, accountNo);
        account.setAccountName(accountName);
        accountRepository.save(account);
        return getAccountManagement(userKey, accountNo);
    }

    public Map<String, Object> verifyAccountPin(String userKey, String accountNo, String accountPin) {
        Account account = getOwnedAccount(userKey, accountNo);
        validateAccountPin(accountPin);
        return Map.of(
                "verified", account.getAccountPinHash() != null
                        && passwordEncoder.matches(accountPin, account.getAccountPinHash())
        );
    }

    @Transactional
    public AccountManagementResponse updateAccountPin(
            String userKey,
            String accountNo,
            String currentAccountPin,
            String newAccountPin
    ) {
        Account account = getOwnedAccount(userKey, accountNo);
        validateAccountPin(currentAccountPin);
        validateAccountPin(newAccountPin);

        if (account.getAccountPinHash() == null
                || !passwordEncoder.matches(currentAccountPin, account.getAccountPinHash())) {
            throw new IllegalArgumentException("현재 계좌 비밀번호가 일치하지 않습니다.");
        }

        account.setAccountPinHash(passwordEncoder.encode(newAccountPin));
        accountRepository.save(account);
        return getAccountManagement(userKey, accountNo);
    }

    public TransferSetupResponse getTransferSetup(String userKey) {
        List<Account> accounts = accountRepository.findAllByUserKey(userKey);
        List<AccountSummaryResponse> accountSummaries = accounts.stream()
                .map(account -> AccountSummaryResponse.builder()
                        .id(account.getId())
                        .accountNo(account.getAccountNo())
                        .accountName(account.getAccountName())
                        .accountType(account.getAccountType().name())
                        .currency(account.getCurrency())
                        .balance(loadBalance(userKey, account.getAccountNo()))
                        .build())
                .toList();

        List<TransferRecentTransactionResponse> transactions = new ArrayList<>();
        for (Account account : accounts) {
            transactions.addAll(loadRecentTransactions(userKey, account.getAccountNo()));
        }

        List<TransferRecentTransactionResponse> recentTransfers = transactions.stream()
                .sorted(Comparator.comparing(
                        item -> (item.transactionDate() == null ? "" : item.transactionDate())
                                + (item.transactionTime() == null ? "" : item.transactionTime()),
                        Comparator.reverseOrder()
                ))
                .limit(10)
                .toList();

        Map<String, TransferRecentRecipientResponse> recipientMap = new LinkedHashMap<>();
        for (TransferRecentTransactionResponse transaction : recentTransfers) {
            if (transaction.counterpartyName() == null && transaction.summary() == null) {
                continue;
            }
            String accountNo = transaction.accountNo() == null ? "" : transaction.accountNo();
            String recipientName = transaction.counterpartyName() != null
                    ? transaction.counterpartyName()
                    : transaction.summary();
            String key = recipientName + "|" + accountNo;
            recipientMap.putIfAbsent(
                    key,
                    TransferRecentRecipientResponse.builder()
                            .name(recipientName)
                            .bankName("SSAFY")
                            .accountNo(accountNo)
                            .lastTransferredAt(joinDateTime(transaction.transactionDate(), transaction.transactionTime()))
                            .build()
            );
        }

        return TransferSetupResponse.builder()
                .accounts(accountSummaries)
                .recentRecipients(recipientMap.values().stream().limit(5).toList())
                .recentTransfers(recentTransfers)
                .build();
    }

    @SuppressWarnings("unchecked")
    public TransferCompletionResponse getTransferCompletion(String userKey, String accountNo, String transactionUniqueNo) {
        Map<String, Object> response = getTransactionHistorySingle(userKey, accountNo, transactionUniqueNo);
        Object rec = client.getRec(response);
        if (!(rec instanceof Map<?, ?> rawMap)) {
            throw new IllegalArgumentException("거래 정보를 찾을 수 없습니다.");
        }

        Map<String, Object> row = (Map<String, Object>) rawMap;
        return TransferCompletionResponse.builder()
                .transactionUniqueNo(firstString(row, "transactionUniqueNo", "tranNo", "transactionNumber", "transactionId"))
                .accountNo(firstString(row, "transactionAccountNo", "accountNo", "withdrawalAccountNo"))
                .transactionDate(firstString(row, "transactionDate", "tranDate"))
                .transactionTime(firstString(row, "transactionTime", "tranTime", "transactionTimeStamp"))
                .amount(firstLong(row, "transactionBalance", "transactionAmount", "tranAmt"))
                .summary(firstString(row, "transactionSummary", "summary", "content"))
                .recipientName(firstString(row, "transactionMemo", "counterpartyName", "opponentName", "accountHolderName"))
                .recipientAccountNo(firstString(row, "opponentAccountNo", "depositAccountNo", "transactionAccountNo"))
                .status(client.isSuccess(response) ? "SUCCESS" : "FAILED")
                .build();
    }

    public Map<String, Object> getAccount(String userKey, String accountNo) {
        return client.getAccount(userKey, accountNo);
    }

    public Map<String, Object> getAccountHolder(String userKey, String accountNo) {
        return client.getAccountHolder(userKey, accountNo);
    }

    public Map<String, Object> getBalance(String userKey, String accountNo) {
        return client.getBalance(userKey, accountNo);
    }

    public Map<String, Object> withdraw(
            String userKey,
            String accountNo,
            String transactionBalance,
            String transactionSummary
    ) {
        return client.withdraw(userKey, accountNo, transactionBalance, transactionSummary);
    }

    public Map<String, Object> deposit(
            String userKey,
            String accountNo,
            String transactionBalance,
            String transactionSummary
    ) {
        return client.deposit(userKey, accountNo, transactionBalance, transactionSummary);
    }

    public Map<String, Object> transfer(
            String userKey,
            String depositAccountNo,
            String withdrawalAccountNo,
            String transactionBalance,
            String depositTransactionSummary,
            String withdrawalTransactionSummary,
            String accountPin
    ) {
        Account account = getOwnedAccount(userKey, withdrawalAccountNo);
        validateAccountPin(accountPin);
        if (account.getAccountPinHash() == null
                || !passwordEncoder.matches(accountPin, account.getAccountPinHash())) {
            throw new IllegalArgumentException("계좌 비밀번호가 일치하지 않습니다.");
        }

        return client.transfer(
                userKey,
                depositAccountNo,
                withdrawalAccountNo,
                transactionBalance,
                depositTransactionSummary,
                withdrawalTransactionSummary
        );
    }

    public Map<String, Object> updateTransferLimit(
            String userKey,
            String accountNo,
            String oneTimeTransferLimit,
            String dailyTransferLimit
    ) {
        return client.updateTransferLimit(userKey, accountNo, oneTimeTransferLimit, dailyTransferLimit);
    }

    public Map<String, Object> getTransactionHistory(
            String userKey,
            String accountNo,
            String startDate,
            String endDate,
            String transactionType,
            String orderByType
    ) {
        String resolvedUserKey = accountRepository.findByAccountNo(accountNo)
                .map(Account::getUserKey)
                .orElse(userKey);
        return client.getTransactionHistory(resolvedUserKey, accountNo, startDate, endDate, transactionType, orderByType);
    }

    public Map<String, Object> getTransactionHistorySingle(String userKey, String accountNo, String transactionUniqueNo) {
        return client.getTransactionHistorySingle(userKey, accountNo, transactionUniqueNo);
    }

    @Transactional
    public Map<String, Object> closeAccount(String userKey, String accountNo, String refundAccountNo) {
        Map<String, Object> balanceResponse = client.getBalance(userKey, accountNo);
        if (client.isSuccess(balanceResponse)) {
            long balance = extractBalance(balanceResponse);
            if (balance > 0 && (refundAccountNo == null || refundAccountNo.isBlank())) {
                log.warn("Account close blocked with remaining balance: accountNo={}, balance={}", accountNo, balance);
                return Map.of(
                        "responseCode", "E_BALANCE_REMAIN",
                        "responseMessage", "계좌에 잔액이 남아 있습니다. 환불 계좌를 선택해 주세요."
                );
            }
        }

        Map<String, Object> response = client.closeAccount(userKey, accountNo, refundAccountNo);
        if (client.isSuccess(response)) {
            accountRepository.findByAccountNo(accountNo)
                    .ifPresent(account -> {
                        accountRepository.delete(account);
                        log.info("Account removed from DB: accountNo={}, userKey={}", accountNo, userKey);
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
                if (balance != null) {
                    return Long.parseLong(balance.toString());
                }
            }
        } catch (NumberFormatException e) {
            log.warn("Failed to parse account balance: {}", e.getMessage());
        }
        return 0;
    }

    @SuppressWarnings("unchecked")
    private Account saveAccountFromResponse(
            Map<String, Object> response,
            String userKey,
            String accountTypeUniqueNo,
            String accountPinHash,
            String accountName
    ) {
        Object rec = client.getRec(response);
        if (!(rec instanceof Map<?, ?> rawMap)) {
            return null;
        }

        Map<String, Object> recMap = (Map<String, Object>) rawMap;
        String accountNo = str(recMap, "accountNo");
        if (accountNo == null) {
            return null;
        }

        Account account = accountRepository.findByAccountNo(accountNo)
                .orElse(new Account());

        account.setAccountNo(accountNo);
        String resolvedAccountTypeUniqueNo = str(recMap, "accountTypeUniqueNo");
        account.setAccountTypeUniqueNo(
                resolvedAccountTypeUniqueNo != null && !resolvedAccountTypeUniqueNo.isBlank()
                        ? resolvedAccountTypeUniqueNo
                        : accountTypeUniqueNo
        );
        account.setBankCode(str(recMap, "bankCode"));
        account.setAccountName(
                accountName != null && !accountName.isBlank()
                        ? accountName
                        : str(recMap, "accountName")
        );
        account.setCurrency(str(recMap, "currency"));
        account.setAccountPinHash(accountPinHash);
        account.setUserKey(userKey);
        account.setCreatedAt(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        if (account.getAccountType() == null) {
            account.setAccountType(AccountType.PERSONAL);
        }

        Account savedAccount = accountRepository.save(account);
        provisionInvestmentAccount(userKey, savedAccount);
        log.info("Account saved: accountNo={}, userKey={}", accountNo, userKey);
        return savedAccount;
    }

    private void grantInitialDeposit(String userKey, Account account) {
        if (account == null || account.getAccountNo() == null || account.getAccountNo().isBlank()) {
            return;
        }

        Map<String, Object> depositResponse = client.deposit(
                userKey,
                account.getAccountNo(),
                INITIAL_DEPOSIT_AMOUNT,
                INITIAL_DEPOSIT_SUMMARY
        );

        if (client.isSuccess(depositResponse)) {
            log.info(
                    "Initial deposit granted: accountNo={}, amount={}, summary={}",
                    account.getAccountNo(),
                    INITIAL_DEPOSIT_AMOUNT,
                    INITIAL_DEPOSIT_SUMMARY
            );
            return;
        }

        log.warn(
                "Initial deposit failed: accountNo={}, responseCode={}",
                account.getAccountNo(),
                client.getResponseCode(depositResponse)
        );
    }

    private void provisionInvestmentAccount(String userKey, Account account) {
        if (account.getAccountType() != AccountType.PERSONAL) {
            return;
        }

        memberRepository.findByUserKey(userKey)
                .map(Member::getAppUser)
                .filter(appUser -> appUser != null)
                .ifPresent(appUser -> investmentAccountService.createOrLinkPersonalAccount(appUser, account));
    }

    private String str(Map<String, Object> map, String key) {
        Object val = map.get(key);
        return val != null ? val.toString() : null;
    }

    private String lookupLocalRecipientName(String accountNo) {
        return accountRepository.findByAccountNo(accountNo)
                .map(account -> memberRepository.findByUserKey(account.getUserKey())
                        .map(member -> {
                            if (member.getAppUser() != null
                                    && member.getAppUser().getName() != null
                                    && !member.getAppUser().getName().isBlank()) {
                                return member.getAppUser().getName();
                            }
                            return member.getUserName();
                        })
                        .orElse(null))
                .orElse(null);
    }

    private long loadBalance(String userKey, String accountNo) {
        Map<String, Object> response = getBalance(userKey, accountNo);
        return extractBalance(response);
    }

    @SuppressWarnings("unchecked")
    private List<TransferRecentTransactionResponse> loadRecentTransactions(String userKey, String accountNo) {
        String endDate = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String startDate = LocalDateTime.now().minusDays(30).format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        Map<String, Object> response = getTransactionHistory(userKey, accountNo, startDate, endDate, "A", "DESC");
        List<Map<String, Object>> rows = extractTransactionRows(client.getRec(response));
        if (rows.isEmpty()) {
            return List.of();
        }

        List<TransferRecentTransactionResponse> results = new ArrayList<>();
        for (Map<String, Object> row : rows) {
            String transactionType = firstString(row, "transactionType", "transactionTypeName", "transactionClassification");
            String counterpartyAccountNo = resolveCounterpartyAccountNo(row, transactionType, accountNo);
            String counterpartyName = resolveCounterpartyName(row, transactionType, counterpartyAccountNo);

            results.add(
                    TransferRecentTransactionResponse.builder()
                            .transactionUniqueNo(firstString(row, "transactionUniqueNo", "tranNo", "transactionNumber"))
                            .accountNo(counterpartyAccountNo)
                            .transactionDate(firstString(row, "transactionDate", "tranDate"))
                            .transactionTime(firstString(row, "transactionTime", "tranTime", "transactionTimeStamp"))
                            .transactionType(transactionType)
                            .amount(firstLong(row, "transactionBalance", "transactionAmount", "tranAmt"))
                            .summary(firstString(row, "transactionSummary", "summary", "content", "transactionMemo"))
                            .counterpartyName(counterpartyName)
                            .build()
            );
        }
        return results;
    }

    private String resolveCounterpartyAccountNo(
            Map<String, Object> row,
            String transactionType,
            String currentAccountNo
    ) {
        boolean incoming = isIncomingTransaction(transactionType);
        boolean outgoing = isOutgoingTransaction(transactionType);

        if (incoming) {
            String accountNo = firstString(
                    row,
                    "opponentAccountNo",
                    "withdrawalAccountNo",
                    "senderAccountNo",
                    "transactionAccountNo"
            );
            if (accountNo != null && !accountNo.equals(currentAccountNo)) {
                return accountNo;
            }
        }

        if (outgoing) {
            String accountNo = firstString(
                    row,
                    "opponentAccountNo",
                    "depositAccountNo",
                    "receiverAccountNo",
                    "transactionAccountNo"
            );
            if (accountNo != null && !accountNo.equals(currentAccountNo)) {
                return accountNo;
            }
        }

        String fallback = firstString(
                row,
                "opponentAccountNo",
                "depositAccountNo",
                "withdrawalAccountNo",
                "senderAccountNo",
                "receiverAccountNo",
                "transactionAccountNo",
                "accountNo"
        );

        if (fallback != null && !fallback.equals(currentAccountNo)) {
            return fallback;
        }
        return fallback;
    }

    private String resolveCounterpartyName(
            Map<String, Object> row,
            String transactionType,
            String counterpartyAccountNo
    ) {
        boolean incoming = isIncomingTransaction(transactionType);
        boolean outgoing = isOutgoingTransaction(transactionType);

        String explicitName;
        if (incoming) {
            explicitName = firstString(
                    row,
                    "counterpartyName",
                    "opponentName",
                    "senderName",
                    "withdrawalAccountHolderName",
                    "accountHolderName"
            );
        } else if (outgoing) {
            explicitName = firstString(
                    row,
                    "counterpartyName",
                    "opponentName",
                    "receiverName",
                    "depositAccountHolderName",
                    "accountHolderName"
            );
        } else {
            explicitName = firstString(
                    row,
                    "counterpartyName",
                    "opponentName",
                    "accountHolderName"
            );
        }

        if (explicitName != null && !explicitName.isBlank()) {
            return explicitName;
        }

        if (counterpartyAccountNo != null && !counterpartyAccountNo.isBlank()) {
            String localName = lookupLocalRecipientName(counterpartyAccountNo);
            if (localName != null && !localName.isBlank()) {
                return localName;
            }
        }

        return firstString(row, "transactionMemo", "transactionSummary", "summary", "content");
    }

    private boolean isIncomingTransaction(String transactionType) {
        String normalized = normalizeTransactionType(transactionType);
        return normalized.contains("DEPOSIT")
                || normalized.contains("CREDIT")
                || normalized.contains("IN")
                || normalized.contains("입금")
                || normalized.equals("M")
                || normalized.equals("1");
    }

    private boolean isOutgoingTransaction(String transactionType) {
        String normalized = normalizeTransactionType(transactionType);
        return normalized.contains("WITHDRAW")
                || normalized.contains("DEBIT")
                || normalized.contains("OUT")
                || normalized.contains("TRANSFER")
                || normalized.contains("출금")
                || normalized.equals("D")
                || normalized.equals("2");
    }

    private String normalizeTransactionType(String transactionType) {
        return transactionType == null ? "" : transactionType.trim().toUpperCase();
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> extractTransactionRows(Object rec) {
        if (rec instanceof List<?> recList) {
            List<Map<String, Object>> rows = new ArrayList<>();
            for (Object item : recList) {
                if (item instanceof Map<?, ?> rawMap) {
                    rows.add((Map<String, Object>) rawMap);
                }
            }
            return rows;
        }

        if (rec instanceof Map<?, ?> recMap) {
            for (String key : List.of(
                    "list",
                    "transactionList",
                    "transactionHistoryList",
                    "transactions",
                    "historyList",
                    "items"
            )) {
                Object nested = recMap.get(key);
                List<Map<String, Object>> nestedRows = extractTransactionRows(nested);
                if (!nestedRows.isEmpty()) {
                    return nestedRows;
                }
            }

            return List.of((Map<String, Object>) recMap);
        }

        return List.of();
    }

    private String firstString(Map<String, Object> row, String... keys) {
        for (String key : keys) {
            Object value = row.get(key);
            if (value != null && !value.toString().isBlank()) {
                return value.toString();
            }
        }
        return null;
    }

    private long firstLong(Map<String, Object> row, String... keys) {
        for (String key : keys) {
            Object value = row.get(key);
            if (value == null) {
                continue;
            }
            try {
                return Long.parseLong(value.toString());
            } catch (NumberFormatException ignored) {
                // try next key
            }
        }
        return 0L;
    }

    private String maskAccountNo(String accountNo) {
        if (accountNo == null || accountNo.length() < 4) {
            return accountNo;
        }
        return accountNo.substring(0, Math.min(3, accountNo.length()))
                + "-****-"
                + accountNo.substring(accountNo.length() - 3);
    }

    private String joinDateTime(String date, String time) {
        if (date == null && time == null) {
            return null;
        }
        if (date == null) {
            return time;
        }
        if (time == null) {
            return date;
        }
        return date + " " + time;
    }

    private Account getOwnedAccount(String userKey, String accountNo) {
        return accountRepository.findByAccountNo(accountNo)
                .filter(found -> userKey.equals(found.getUserKey()))
                .orElseThrow(() -> new IllegalArgumentException("계좌 정보를 찾을 수 없습니다."));
    }

    private void validateAccountPin(String accountPin) {
        if (accountPin == null || !accountPin.matches("\\d{4}")) {
            throw new IllegalArgumentException("계좌 비밀번호는 4자리 숫자여야 합니다.");
        }
    }
}
