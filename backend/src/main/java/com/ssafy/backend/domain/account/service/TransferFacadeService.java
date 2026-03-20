package com.ssafy.backend.domain.account.service;

import com.ssafy.backend.domain.account.dto.TransferExecuteRequest;
import com.ssafy.backend.domain.account.dto.TransferExecutionResponse;
import com.ssafy.backend.domain.account.dto.TransferRecipientVerificationResponse;
import com.ssafy.backend.domain.account.dto.TransferSetupResponse;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.auth.service.FinanceLinkService;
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

    @Transactional(readOnly = true)
    public TransferSetupResponse getTransferSetup(String userId) {
        String userKey = getUserKey(userId);
        return demandDepositService.getTransferSetup(userKey);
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

        return TransferRecipientVerificationResponse.builder()
                .accountNo(accountNo)
                .bankName(DEFAULT_BANK_NAME)
                .accountHolderName(holderName)
                .valid(holderName != null && !holderName.isBlank())
                .build();
    }

    @Transactional
    public TransferExecutionResponse executeTransfer(String userId, TransferExecuteRequest request) {
        String userKey = getUserKey(userId);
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
                    headerObj instanceof Map<?, ?> errorHeader
                            ? firstString(errorHeader, "responseMessage")
                            : "Transfer request failed."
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
            return TransferExecutionResponse.builder()
                    .transactionUniqueNo(completion.transactionUniqueNo())
                    .withdrawalAccountNo(request.getWithdrawalAccountNo())
                    .depositAccountNo(request.getDepositAccountNo())
                    .recipientName(completion.recipientName())
                    .recipientAccountNo(completion.recipientAccountNo())
                    .amount(completion.amount())
                    .transactionDate(completion.transactionDate())
                    .transactionTime(completion.transactionTime())
                    .status(completion.status())
                    .build();
        }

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
        AppUser appUser = appUserResolver.resolve(userId);
        return financeLinkService.getOrProvisionUserKey(appUser);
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
}
