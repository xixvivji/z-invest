package com.ssafy.backend.domain.group.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.Builder;

@Builder
public record GroupCreateResponse(
        Long id,
        String groupName,
        String leaderUserKey,
        String stockAccountNumber,
        String stockAccountName,
        long cashBalance,
        String status,
        LocalDateTime createdAt,
        String groupImageUrl,
        String category,
        Long targetAmount,
        Long memberContribution,
        LocalDate endDate
) {
}
