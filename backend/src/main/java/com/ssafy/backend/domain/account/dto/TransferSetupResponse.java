package com.ssafy.backend.domain.account.dto;

import java.util.List;
import lombok.Builder;

@Builder
public record TransferSetupResponse(
        List<AccountSummaryResponse> accounts,
        List<TransferRecentRecipientResponse> recentRecipients,
        List<TransferRecentTransactionResponse> recentTransfers
) {
}
