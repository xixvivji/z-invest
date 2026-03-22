package com.ssafy.backend.domain.group.dto;

import java.time.LocalDateTime;
import java.util.List;
import lombok.Builder;

@Builder
public record GroupDissolutionVoteDetailResponse(
        Long voteId,
        Long groupId,
        String groupName,
        String status,
        LocalDateTime deadline,
        int totalMembers,
        int agreedCount,
        int rejectedCount,
        int pendingCount,
        LocalDateTime createdAt,
        LocalDateTime completedAt,
        List<GroupVoteMemberStatusResponse> members
) {
}
