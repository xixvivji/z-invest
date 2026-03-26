package com.ssafy.backend.domain.shortform.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "유저 프로필 숏폼 그리드 아이템")
public class ShortformProfileItemResponse {

    @Schema(description = "숏폼 ID (UUID)")
    private String shortformId;

    @Schema(description = "숏폼 제목")
    private String title;

    @Schema(description = "썸네일 Presigned GET URL (3600초 유효)")
    private String thumbnailUrl;

    @Schema(description = "좋아요 수")
    private long likeCount;

    @Schema(description = "조회수")
    private long viewCount;
}
