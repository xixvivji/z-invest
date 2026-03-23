package com.ssafy.backend.domain.account.dto;

import lombok.Builder;

@Builder
public record TransferLimitResponse(
        String accountNo,
        String accountName,
        String oneTimeTransferLimit,
        String dailyTransferLimit
) {
}
