package com.ssafy.backend.domain.shortform.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "조회수 업데이트 응답")
public class ShortformViewResponse {

    @Schema(description = "숏폼 ID")
    private String shortformId;

    @Schema(description = "업데이트된 조회수")
    private long viewCount;
}
