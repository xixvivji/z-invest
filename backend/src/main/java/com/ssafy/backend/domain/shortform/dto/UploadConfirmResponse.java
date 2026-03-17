package com.ssafy.backend.domain.shortform.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
@Schema(description = "숏폼 업로드 확정 응답")
public class UploadConfirmResponse {

    @Schema(description = "숏폼 ID (UUID)", example = "550e8400-e29b-41d4-a716-446655440000")
    private String shortformId;

    @Schema(description = "영상 Presigned GET URL (3600초 유효)")
    private String videoUrl;

    @Schema(description = "썸네일 Presigned GET URL (3600초 유효)")
    private String thumbnailUrl;

    @Schema(description = "숏폼 상태", example = "ACTIVE")
    private String status;

    @Schema(description = "저장된 종목 태그 목록")
    private List<StockTagResponse> stockTags;
}
