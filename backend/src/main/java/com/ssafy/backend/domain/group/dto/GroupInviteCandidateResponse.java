package com.ssafy.backend.domain.group.dto;

import lombok.Builder;

@Builder
public record GroupInviteCandidateResponse(
        Long appUserId,
        String userKey,
        String userId,
        String name,
        String handle,
        String avatarUrl
) {
}
