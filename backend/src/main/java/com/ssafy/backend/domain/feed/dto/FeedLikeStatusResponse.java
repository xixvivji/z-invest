package com.ssafy.backend.domain.feed.dto;

import lombok.Builder;

@Builder
public record FeedLikeStatusResponse(
        Long feedId,
        boolean liked,
        long likeCount
) {
}
