package com.ssafy.backend.domain.account.dto;

import lombok.Builder;

@Builder
public record TransferRecipientVerificationResponse(
        String accountNo,
        String bankName,
        String accountHolderName,
        boolean valid
) {
}
