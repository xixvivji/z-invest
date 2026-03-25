package com.ssafy.backend.domain.group.dto;

import lombok.Builder;

@Builder
public record GroupVoteMemberStatusResponse(
        String userKey,
        String userId,
        String name,
        String displayName,
        String role,
        String voteStatus
) {
}
