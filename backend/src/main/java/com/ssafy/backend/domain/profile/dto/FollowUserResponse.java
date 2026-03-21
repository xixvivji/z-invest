package com.ssafy.backend.domain.profile.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;

@Builder
public record FollowUserResponse(
        @Schema(description = "앱 사용자 ID", example = "2")
        Long appUserId,

        @Schema(description = "금융망 userId", example = "kjw3568@naver.com")
        String userId,

        @Schema(description = "표시 이름", example = "김지원")
        String name,

        @Schema(description = "프로필 이미지 URL", example = "https://example.com/profile.jpg")
        String profileImageUrl,

        @Schema(description = "현재 로그인 사용자가 이 사용자를 팔로우 중인지 여부", example = "true")
        boolean followedByMe
) {
}
