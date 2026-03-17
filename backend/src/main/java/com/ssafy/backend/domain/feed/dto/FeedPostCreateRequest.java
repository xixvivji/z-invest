package com.ssafy.backend.domain.feed.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "피드 등록 요청")
public class FeedPostCreateRequest {

    @NotBlank
    @Size(max = 120)
    @Schema(description = "피드 제목", example = "삼성전자 매수 관점 정리")
    private String title;

    @NotBlank
    @Schema(description = "피드 본문", example = "최근 실적과 수급을 기준으로 매수 관점을 정리했습니다.")
    private String content;

    @Schema(description = "썸네일 URL", example = "https://cdn.example.com/thumbnail.png")
    private String thumbnailUrl;

    @Schema(description = "영상 URL", example = "https://cdn.example.com/video.mp4")
    private String videoUrl;

    @Schema(description = "관련 종목 코드 목록", example = "[\"005930\",\"000660\"]")
    private List<String> stockCodes;

    @Schema(description = "공식 피드 여부", example = "false")
    private Boolean official;
}
