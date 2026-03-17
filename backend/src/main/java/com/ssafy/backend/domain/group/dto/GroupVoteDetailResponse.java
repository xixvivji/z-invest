package com.ssafy.backend.domain.group.dto;

import java.time.LocalDateTime;
import java.util.List;
import lombok.Builder;

@Builder
public record GroupVoteDetailResponse(
        Long voteId,
        Long groupId,
        String title,
        String stockCode,
        String stockName,
        long amount,
        String reason,
        String proposerUserKey,
        String status,
        int totalMembers,
        int agreedCount,
        int rejectedCount,
        int pendingCount,
        LocalDateTime createdAt,
        LocalDateTime completedAt,
        List<GroupVoteMemberStatusResponse> members
) {
}
