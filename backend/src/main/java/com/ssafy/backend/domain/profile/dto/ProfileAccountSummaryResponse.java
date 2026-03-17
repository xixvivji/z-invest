package com.ssafy.backend.domain.profile.dto;

import lombok.Builder;

@Builder
public record ProfileAccountSummaryResponse(
        String accountNo,
        String accountName,
        String accountType,
        long balance
) {
}
