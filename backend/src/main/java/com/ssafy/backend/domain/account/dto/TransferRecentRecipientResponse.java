package com.ssafy.backend.domain.account.dto;

import lombok.Builder;

@Builder
public record TransferRecentRecipientResponse(
        String name,
        String bankName,
        String accountNo,
        String lastTransferredAt
) {
}
