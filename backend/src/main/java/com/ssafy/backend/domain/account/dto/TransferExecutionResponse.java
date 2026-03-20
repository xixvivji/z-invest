package com.ssafy.backend.domain.account.dto;

import lombok.Builder;

@Builder
public record TransferExecutionResponse(
        String transactionUniqueNo,
        String withdrawalAccountNo,
        String depositAccountNo,
        String recipientName,
        String recipientAccountNo,
        long amount,
        String transactionDate,
        String transactionTime,
        String status
) {
}
