package com.ssafy.backend.domain.group.dto;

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
        long cashBalance,
        int memberCount,
        boolean leader,
        String status,
        LocalDateTime createdAt,
        List<GroupHomeMemberResponse> members,
        List<GroupHomeProposalResponse> recentProposals
) {
}
