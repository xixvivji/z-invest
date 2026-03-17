package com.ssafy.backend.domain.group.dto;

import java.time.LocalDateTime;
import lombok.Builder;

@Builder
public record GroupHomeProposalResponse(
        Long voteId,
        String title,
        String stockCode,
        String stockName,
        long amount,
        String status,
        String proposerUserKey,
        int agreedCount,
        int pendingCount,
        int totalMembers,
        LocalDateTime createdAt,
        LocalDateTime completedAt
) {
}
