package com.ssafy.backend.domain.account.dto;

import lombok.Builder;

@Builder
public record TransferCompletionResponse(
        String transactionUniqueNo,
        String accountNo,
        String transactionDate,
        String transactionTime,
        long amount,
        String summary,
        String recipientName,
        String recipientAccountNo,
        String status
) {
}
