package com.ssafy.backend.domain.shortform.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "숏폼 업로드 초기화 응답")
public class UploadInitResponse {

    @Schema(description = "업로드 ID (UUID, Confirm API에서 사용)", example = "550e8400-e29b-41d4-a716-446655440000")
    private String uploadId;

    @Schema(description = "영상 Presigned PUT URL (900초 유효)")
    private String videoPresignedUrl;

    @Schema(description = "썸네일 Presigned PUT URL (900초 유효)")
    private String thumbnailPresignedUrl;

    @Schema(description = "URL 만료 시간(초)", example = "900")
    private int expiresIn;
}
