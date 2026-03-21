package com.ssafy.backend.domain.shortform.dto;

import com.ssafy.backend.domain.auth.entity.AppUser;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "업로더 정보")
public class UploaderInfoResponse {

    @Schema(description = "업로더 ID", example = "1")
    private Long id;

    @Schema(description = "닉네임", example = "홍길동")
    private String nickname;

    @Schema(description = "프로필 이미지 URL")
    private String profileImageUrl;

    public static UploaderInfoResponse from(AppUser appUser, String profileImageUrl) {
        return UploaderInfoResponse.builder()
                .id(appUser.getId())
                .nickname(appUser.getName())
                .profileImageUrl(profileImageUrl)
                .build();
    }
}
