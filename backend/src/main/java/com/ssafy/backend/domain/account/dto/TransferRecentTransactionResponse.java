package com.ssafy.backend.domain.account.dto;

import lombok.Builder;

@Builder
public record TransferRecentTransactionResponse(
        String transactionUniqueNo,
        String accountNo,
        String transactionDate,
        String transactionTime,
        String transactionType,
        long amount,
        String summary,
        String counterpartyName
) {
}
