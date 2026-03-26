package com.ssafy.backend.domain.group.dto;

import lombok.Builder;

@Builder
public record GroupHomeMemberResponse(
        Long appUserId,
        String userKey,
        String userId,
        String name,
        String displayName,
        String role,
        String avatarUrl
) {
}
