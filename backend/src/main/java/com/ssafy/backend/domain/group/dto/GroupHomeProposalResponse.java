package com.ssafy.backend.domain.group.dto;

import com.ssafy.backend.domain.invest.order.entity.OrderType;
import java.time.LocalDateTime;
import lombok.Builder;

@Builder
public record GroupHomeProposalResponse(
        Long voteId,
        String title,
        String stockCode,
        String stockName,
        long amount,
        OrderType orderType,
        Long limitPrice,
        String status,
        String proposerUserKey,
        int agreedCount,
        int pendingCount,
        int totalMembers,
        LocalDateTime createdAt,
        LocalDateTime completedAt
) {
}
