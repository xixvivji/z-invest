package com.ssafy.backend.domain.account.dto;

import lombok.Builder;

@Builder
public record AccountSummaryResponse(
        Long id,
        String accountNo,
        String accountName,
        String accountType,
        String currency,
        long balance
) {
}
