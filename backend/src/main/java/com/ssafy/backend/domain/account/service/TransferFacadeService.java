package com.ssafy.backend.domain.account.service;

import com.ssafy.backend.domain.account.dto.TransferExecuteRequest;
import com.ssafy.backend.domain.account.dto.TransferExecutionResponse;
import com.ssafy.backend.domain.account.dto.TransferRecipientVerificationResponse;
import com.ssafy.backend.domain.account.dto.TransferSetupResponse;
import com.ssafy.backend.domain.account.repository.AccountRepository;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.auth.service.FinanceLinkService;
import com.ssafy.backend.domain.member.repository.MemberRepository;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TransferFacadeService {

    private static final String DEFAULT_BANK_NAME = "SSAFY";

    private final AppUserResolver appUserResolver;
    private final FinanceLinkService financeLinkService;
    private final DemandDepositService demandDepositService;
    private final RecentTransferRecipientService recentTransferRecipientService;
    private final AccountRepository accountRepository;
    private final MemberRepository memberRepository;

    @Transactional(readOnly = true)
    public TransferSetupResponse getTransferSetup(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        String userKey = getUserKey(appUser);
        TransferSetupResponse setup = demandDepositService.getTransferSetup(userKey);
        var recentRecipients = recentTransferRecipientService.getRecentRecipients(appUser, 5);

        if (recentRecipients.isEmpty()) {
            recentRecipients = setup.recentRecipients().stream()
                    .filter(recipient -> recipient.accountNo() != null && !recipient.accountNo().isBlank())
                    .limit(5)
                    .toList();
        }

        return TransferSetupResponse.builder()
                .accounts(setup.accounts())
                .recentRecipients(recentRecipients)
                .recentTransfers(setup.recentTransfers())
                .build();
    }

    @Transactional(readOnly = true)
    public TransferRecipientVerificationResponse verifyRecipient(String userId, String accountNo) {
        String userKey = getUserKey(userId);
        Map<String, Object> response = demandDepositService.getAccountHolder(userKey, accountNo);
        Object headerObj = response == null ? null : response.get("Header");
        Object recObj = response == null ? null : response.get("REC");

        if (!(headerObj instanceof Map<?, ?> header) || !"H0000".equals(stringValue(header.get("responseCode")))) {
            return TransferRecipientVerificationResponse.builder()
                    .accountNo(accountNo)
                    .bankName(DEFAULT_BANK_NAME)
                    .accountHolderName(null)
                    .valid(false)
                    .build();
        }

        String holderName = null;
        if (recObj instanceof Map<?, ?> rec) {
            holderName = firstString(
                    rec,
                    "accountHolderName",
                    "accountHolder",
                    "customerName",
                    "userName",
                    "name",
                    "accountName"
            );
        }
        if (holderName == null || holderName.isBlank()) {
            holderName = lookupLocalRecipientName(accountNo);
        }

        return TransferRecipientVerificationResponse.builder()
                .accountNo(accountNo)
                .bankName(DEFAULT_BANK_NAME)
                .accountHolderName(holderName)
                .valid(holderName != null && !holderName.isBlank())
                .build();
    }

    @Transactional
    public TransferExecutionResponse executeTransfer(String userId, TransferExecuteRequest request) {
        AppUser appUser = appUserResolver.resolve(userId);
        String userKey = getUserKey(appUser);
        Map<String, Object> response = demandDepositService.transfer(
                userKey,
                request.getDepositAccountNo(),
                request.getWithdrawalAccountNo(),
                request.getTransactionBalance(),
                request.getDepositTransactionSummary(),
                request.getWithdrawalTransactionSummary(),
                request.getAccountPin()
        );

        Object headerObj = response == null ? null : response.get("Header");
        if (!(headerObj instanceof Map<?, ?> header) || !"H0000".equals(stringValue(header.get("responseCode")))) {
            throw BusinessException.of(
                    ErrorCode.UNPROCESSABLE_ENTITY,
                    resolveTransferErrorMessage(response, headerObj)
            );
        }

        String transactionUniqueNo = null;
        Object recObj = response.get("REC");
        if (recObj instanceof Map<?, ?> rec) {
            transactionUniqueNo = firstString(rec, "transactionUniqueNo", "tranNo", "transactionNumber");
        }

        if (transactionUniqueNo != null && !transactionUniqueNo.isBlank()) {
            var completion = demandDepositService.getTransferCompletion(
                    userKey,
                    request.getWithdrawalAccountNo(),
                    transactionUniqueNo
            );
            String recipientName = resolveRecipientName(
                    userKey,
                    request.getDepositAccountNo(),
                    completion.recipientName(),
                    request
            );
            saveRecentRecipient(appUser, request.getDepositAccountNo(), recipientName, DEFAULT_BANK_NAME);

            return TransferExecutionResponse.builder()
                    .transactionUniqueNo(completion.transactionUniqueNo())
                    .withdrawalAccountNo(request.getWithdrawalAccountNo())
                    .depositAccountNo(request.getDepositAccountNo())
                    .recipientName(recipientName)
                    .recipientAccountNo(request.getDepositAccountNo())
                    .amount(completion.amount())
                    .transactionDate(completion.transactionDate())
                    .transactionTime(completion.transactionTime())
                    .status(completion.status())
                    .build();
        }

        saveRecentRecipient(
                appUser,
                request.getDepositAccountNo(),
                resolveRecipientName(userKey, request.getDepositAccountNo(), null, request),
                DEFAULT_BANK_NAME
        );

        return TransferExecutionResponse.builder()
                .transactionUniqueNo(null)
                .withdrawalAccountNo(request.getWithdrawalAccountNo())
                .depositAccountNo(request.getDepositAccountNo())
                .recipientName(request.getDepositTransactionSummary())
                .recipientAccountNo(request.getDepositAccountNo())
                .amount(parseLong(request.getTransactionBalance()))
                .transactionDate(null)
                .transactionTime(null)
                .status("SUCCESS")
                .build();
    }

    private String getUserKey(String userId) {
        return getUserKey(appUserResolver.resolve(userId));
    }

    private String getUserKey(AppUser appUser) {
        return financeLinkService.getOrProvisionUserKey(appUser);
    }

    private void saveRecentRecipient(AppUser appUser, String accountNo, String recipientName, String bankName) {
        recentTransferRecipientService.saveRecentRecipient(appUser, accountNo, recipientName, bankName);
    }

    private String resolveRecipientName(
            String userKey,
            String accountNo,
            String completionRecipientName,
            TransferExecuteRequest request
    ) {
        String verifiedName = lookupRecipientName(userKey, accountNo);
        if (verifiedName != null && !verifiedName.isBlank()) {
            return verifiedName;
        }
        String localName = lookupLocalRecipientName(accountNo);
        if (localName != null && !localName.isBlank()) {
            return localName;
        }
        if (completionRecipientName != null && !completionRecipientName.isBlank()) {
            return completionRecipientName;
        }
        if (request.getDepositTransactionSummary() != null && !request.getDepositTransactionSummary().isBlank()) {
            return request.getDepositTransactionSummary();
        }
        return accountNo;
    }

    private String lookupRecipientName(String userKey, String accountNo) {
        Map<String, Object> response = demandDepositService.getAccountHolder(userKey, accountNo);
        Object headerObj = response == null ? null : response.get("Header");
        Object recObj = response == null ? null : response.get("REC");

        if (!(headerObj instanceof Map<?, ?> header) || !"H0000".equals(stringValue(header.get("responseCode")))) {
            return null;
        }
        if (!(recObj instanceof Map<?, ?> rec)) {
            return null;
        }

        return firstString(
                rec,
                "accountHolderName",
                "accountHolder",
                "customerName",
                "userName",
                "name",
                "accountName"
        );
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

    private String stringValue(Object value) {
        return value == null ? null : value.toString();
    }

    private String firstString(Map<?, ?> row, String... keys) {
        for (String key : keys) {
            Object value = row.get(key);
            if (value != null && !value.toString().isBlank()) {
                return value.toString();
            }
        }
        return null;
    }

    private long parseLong(String value) {
        try {
            return Long.parseLong(value);
        } catch (NumberFormatException ignored) {
            return 0L;
        }
    }

    private String resolveTransferErrorMessage(Object response, Object headerObj) {
        if (headerObj instanceof Map<?, ?> errorHeader) {
            String message = firstString(
                    errorHeader,
                    "responseMessage",
                    "responseMsg",
                    "msg1",
                    "message"
            );
            if (message != null && !message.isBlank()) {
                return message;
            }

            String responseCode = firstString(errorHeader, "responseCode", "code");
            if (responseCode != null && !responseCode.isBlank()) {
                return "송금 요청이 거절되었습니다. (" + responseCode + ")";
            }
        }

        if (response instanceof Map<?, ?> responseMap) {
            String message = firstString(
                    responseMap,
                    "responseMessage",
                    "responseMsg",
                    "msg1",
                    "message"
            );
            if (message != null && !message.isBlank()) {
                return message;
            }
        }

        return "송금 요청이 거절되었습니다.";
    }
}
