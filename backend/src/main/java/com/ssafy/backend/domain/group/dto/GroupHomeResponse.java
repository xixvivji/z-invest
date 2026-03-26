package com.ssafy.backend.domain.group.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import lombok.Builder;

@Builder
public record GroupHomeResponse(
        Long groupId,
        String groupName,
        String leaderUserKey,
        String stockAccountNumber,
        String stockAccountName,
        String groupImageUrl,
        String category,
        Long targetAmount,
        Long memberContribution,
        LocalDate endDate,
        long cashBalance,
        long totalStockPurchaseAmount,
        long totalStockEvaluationAmount,
        long totalAssetAmount,
        int memberCount,
        boolean leader,
        String status,
        LocalDateTime createdAt,
        List<GroupHomeMemberResponse> members,
        List<GroupHomeProposalResponse> recentProposals,
        List<GroupHoldingSummaryResponse> holdings,
        boolean hasVoteHistory
) {
}
