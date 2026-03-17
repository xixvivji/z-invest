package com.ssafy.backend.domain.profile.dto;

import lombok.Builder;

@Builder
public record FollowStatusResponse(
        Long targetAppUserId,
        boolean following,
        int followerCount,
        int followingCount
) {
}
