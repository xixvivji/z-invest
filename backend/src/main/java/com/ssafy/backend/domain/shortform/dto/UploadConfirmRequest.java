package com.ssafy.backend.domain.shortform.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Schema(description = "숏폼 업로드 확정 요청")
public class UploadConfirmRequest {

    @NotBlank
    @Schema(description = "Init API에서 발급받은 업로드 ID", example = "550e8400-e29b-41d4-a716-446655440000")
    private String uploadId;

    @NotBlank
    @Size(max = 100)
    @Schema(description = "숏폼 제목", example = "삼성전자 실적 분석")
    private String title;

    @Schema(description = "AI 요약", example = "삼성전자의 최근 분기 실적을 분석합니다.")
    private String aiSummary;

    @NotNull
    @Positive
    @Max(30) // ShortformUploadPolicy.MAX_DURATION_SECONDS
    @Schema(description = "영상 길이 (초, 최대 30초)", example = "25")
    private Integer durationSeconds;

    @Valid
    @Schema(description = "종목 태그 목록")
    private List<StockTagRequest> stockTags;
}
