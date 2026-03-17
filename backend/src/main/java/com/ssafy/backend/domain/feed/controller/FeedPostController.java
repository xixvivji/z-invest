package com.ssafy.backend.domain.feed.controller;

import com.ssafy.backend.domain.feed.dto.FeedLikeStatusResponse;
import com.ssafy.backend.domain.feed.dto.FeedPostCreateRequest;
import com.ssafy.backend.domain.feed.dto.FeedPostResponse;
import com.ssafy.backend.domain.feed.dto.FeedTabType;
import com.ssafy.backend.domain.feed.service.FeedLikeService;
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
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "피드", description = "피드 목록 조회, 검색, 등록, 좋아요를 처리하는 API입니다.")
@RestController
@RequestMapping("/api/v1/feeds")
@RequiredArgsConstructor
public class FeedPostController {

    private final FeedPostService feedPostService;
    private final FeedLikeService feedLikeService;

    @Operation(
            summary = "피드 목록 조회",
            description = """
                    피드 탭 기준으로 목록을 조회합니다.

                    지원 탭:
                    - RECOMMENDED: 전체 추천 피드
                    - FOLLOWING: 내가 팔로우한 사용자의 피드
                    - OFFICIAL: 공식 피드

                    각 피드에는 작성자, 제목, 본문, 영상 URL, 썸네일, 관련 종목, 좋아요 수, likedByMe 정보가 포함됩니다.
                    """
    )
    @GetMapping
    public ResponseEntity<ApiResponse<List<FeedPostResponse>>> getFeeds(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "조회할 피드 탭", example = "RECOMMENDED")
            @RequestParam(defaultValue = "RECOMMENDED") FeedTabType tab
    ) {
        return ApiResponses.ok(feedPostService.getFeeds(userId, tab));
    }

    @Operation(
            summary = "피드 검색",
            description = """
                    키워드와 공식 피드 여부 조건으로 피드를 검색합니다.

                    제목, 본문, 관련 종목코드 기준으로 검색하며,
                    officialOnly=true이면 공식 피드만 대상으로 검색합니다.
                    """
    )
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<FeedPostResponse>>> searchFeeds(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "검색 키워드", example = "삼성전자")
            @RequestParam(defaultValue = "") String keyword,
            @Parameter(description = "공식 피드만 조회할지 여부", example = "false")
            @RequestParam(defaultValue = "false") boolean officialOnly
    ) {
        return ApiResponses.ok(feedPostService.searchFeeds(userId, keyword, officialOnly));
    }

    @Operation(
            summary = "피드 등록",
            description = """
                    새 피드를 등록합니다.

                    제목, 본문, 영상 URL, 썸네일 URL, 관련 종목코드, 공식 여부를 함께 저장할 수 있습니다.
                    현재는 메타 정보 저장 API이며, 추후 S3 업로드 완료 후 생성하는 흐름과 연결할 수 있습니다.
                    """
    )
    @PostMapping
    public ResponseEntity<ApiResponse<FeedPostResponse>> createFeed(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody FeedPostCreateRequest request
    ) {
        return ApiResponses.created(feedPostService.createFeed(userId, request));
    }

    @Operation(
            summary = "피드 좋아요",
            description = """
                    현재 로그인한 사용자가 특정 피드에 좋아요를 추가합니다.

                    이미 좋아요를 누른 상태에서 다시 호출해도 중복 좋아요는 생성하지 않습니다.
                    최신 좋아요 수와 liked 상태를 함께 반환합니다.
                    """
    )
    @PostMapping("/{feedId}/like")
    public ResponseEntity<ApiResponse<FeedLikeStatusResponse>> likeFeed(
            @AuthenticationPrincipal String userId,
            @PathVariable Long feedId
    ) {
        return ApiResponses.ok(feedLikeService.like(userId, feedId));
    }

    @Operation(
            summary = "피드 좋아요 취소",
            description = """
                    현재 로그인한 사용자가 특정 피드의 좋아요를 취소합니다.

                    좋아요가 없는 상태에서 호출해도 서비스 정책에 따라 안전하게 처리됩니다.
                    """
    )
    @DeleteMapping("/{feedId}/like")
    public ResponseEntity<ApiResponse<FeedLikeStatusResponse>> unlikeFeed(
            @AuthenticationPrincipal String userId,
            @PathVariable Long feedId
    ) {
        return ApiResponses.ok(feedLikeService.unlike(userId, feedId));
    }
}
