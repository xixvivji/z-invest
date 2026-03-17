package com.ssafy.backend.domain.account.dto;

import lombok.Builder;

@Builder
public record AccountManagementResponse(
        Long id,
        String accountNo,
        String maskedAccountNo,
        String accountName,
        String accountType,
        String currency,
        long balance
) {
}
