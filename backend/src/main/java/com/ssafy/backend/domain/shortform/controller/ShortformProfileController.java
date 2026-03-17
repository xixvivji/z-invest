package com.ssafy.backend.domain.shortform.controller;

import com.ssafy.backend.domain.shortform.dto.CursorPageResponse;
import com.ssafy.backend.domain.shortform.dto.ShortformProfileItemResponse;
import com.ssafy.backend.domain.shortform.service.ShortformProfileService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "유저 프로필", description = "유저 숏폼 피드 API")
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class ShortformProfileController {

    private final ShortformProfileService shortformProfileService;

    @Operation(
            summary = "유저 프로필 숏폼 피드",
            description = "특정 유저가 업로드한 숏폼을 썸네일 그리드 형태로 반환합니다. 최신순 정렬, 커서 기반 페이지네이션."
    )
    @GetMapping("/{userId}/shortforms")
    public ResponseEntity<ApiResponse<CursorPageResponse<ShortformProfileItemResponse>>> getProfileFeed(
            @Parameter(description = "조회할 유저 ID", example = "1")
            @PathVariable Long userId,
            @Parameter(description = "커서 (첫 요청 시 생략)")
            @RequestParam(required = false) String cursor,
            @Parameter(description = "페이지 크기 (기본 9, 그리드 3x3)", example = "9")
            @RequestParam(defaultValue = "9") int size
    ) {
        return ApiResponses.ok(shortformProfileService.getProfileFeed(userId, cursor, size));
    }
}
