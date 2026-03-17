package com.ssafy.backend.domain.shortform.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "숏폼 업로드 초기화 요청")
public class UploadInitRequest {

    @NotBlank
    @Schema(description = "영상 Content-Type (video/mp4만 허용)", example = "video/mp4")
    private String videoContentType;

    @Positive
    @Schema(description = "영상 파일 크기 (bytes, 최대 50MB)", example = "10485760")
    private long videoSizeBytes;

    @NotBlank
    @Schema(description = "썸네일 Content-Type (image/jpeg, image/png 허용)", example = "image/jpeg")
    private String thumbnailContentType;

    @Positive
    @Schema(description = "썸네일 파일 크기 (bytes, 최대 5MB)", example = "1048576")
    private long thumbnailSizeBytes;
}
