package com.ssafy.backend.domain.shortform.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
@Schema(description = "숏폼 피드 아이템")
public class ShortformFeedItemResponse {

    @Schema(description = "숏폼 ID (UUID)")
    private String shortformId;

    @Schema(description = "영상 Presigned GET URL (3600초 유효)")
    private String videoUrl;

    @Schema(description = "썸네일 Presigned GET URL (3600초 유효)")
    private String thumbnailUrl;

    @Schema(description = "제목")
    private String title;

    @Schema(description = "AI 요약")
    private String aiSummary;

    @Schema(description = "종목 태그 목록")
    private List<StockTagResponse> stockTags;

    @Schema(description = "좋아요 수")
    private long likeCount;

    @Schema(description = "조회수")
    private long viewCount;

    @Schema(description = "현재 사용자의 좋아요 여부")
    private boolean isLiked;

    @Schema(description = "업로더 정보")
    private UploaderInfoResponse uploaderInfo;
}
