package com.ssafy.backend.domain.feed.controller;

import com.ssafy.backend.domain.feed.dto.FeedPostCreateRequest;
import com.ssafy.backend.domain.feed.dto.FeedPostResponse;
import com.ssafy.backend.domain.feed.service.FeedPostService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "피드", description = "피드 목록, 검색, 등록 API")
@RestController
@RequestMapping("/api/v1/feeds")
@RequiredArgsConstructor
public class FeedPostController {

    private final FeedPostService feedPostService;

    @Operation(summary = "피드 목록", description = "최신 피드 목록을 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<FeedPostResponse>>> getFeeds() {
        return ApiResponses.ok(feedPostService.getFeeds());
    }

    @Operation(summary = "피드 검색", description = "제목, 본문, 종목 코드 기준으로 피드를 검색합니다.")
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<FeedPostResponse>>> searchFeeds(
            @Parameter(description = "검색 키워드", example = "삼성전자")
            @RequestParam(defaultValue = "") String keyword
    ) {
        return ApiResponses.ok(feedPostService.searchFeeds(keyword));
    }

    @Operation(summary = "피드 등록", description = "업로드 메타데이터를 저장해 새 피드를 등록합니다.")
    @PostMapping
    public ResponseEntity<ApiResponse<FeedPostResponse>> createFeed(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody FeedPostCreateRequest request
    ) {
        return ApiResponses.created(feedPostService.createFeed(userId, request));
    }
}
