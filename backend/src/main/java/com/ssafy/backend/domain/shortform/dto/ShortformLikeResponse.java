package com.ssafy.backend.domain.shortform.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "좋아요 토글 응답")
public class ShortformLikeResponse {

    @Schema(description = "숏폼 ID")
    private String shortformId;

    @Schema(description = "좋아요 적용 여부 (true=추가, false=취소)")
    private boolean isLiked;

    @Schema(description = "업데이트된 좋아요 수")
    private long likeCount;
}
