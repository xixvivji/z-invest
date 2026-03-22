package com.ssafy.backend.domain.shortform.dto;

import com.ssafy.backend.domain.auth.entity.AppUser;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "쇼트폼 업로더 정보")
public class UploaderInfoResponse {

    @Schema(description = "업로더 AppUser ID", example = "1")
    private Long id;

    @Schema(description = "업로더 표시 이름", example = "김지원")
    private String nickname;

    @Schema(description = "업로더 프로필 이미지 URL")
    private String profileImageUrl;

    @Schema(description = "현재 사용자의 팔로우 여부", example = "true")
    private boolean followedByMe;

    public static UploaderInfoResponse from(
            AppUser appUser,
            String profileImageUrl,
            boolean followedByMe
    ) {
        return UploaderInfoResponse.builder()
                .id(appUser.getId())
                .nickname(appUser.getName())
                .profileImageUrl(profileImageUrl)
                .followedByMe(followedByMe)
                .build();
    }
}
