package com.ssafy.backend.domain.shortform.controller;

import com.ssafy.backend.domain.shortform.dto.CursorPageResponse;
import com.ssafy.backend.domain.shortform.dto.ShortformFeedItemResponse;
import com.ssafy.backend.domain.shortform.dto.ShortformLikeResponse;
import com.ssafy.backend.domain.shortform.dto.ShortformViewResponse;
import com.ssafy.backend.domain.shortform.entity.enums.FeedType;
import com.ssafy.backend.domain.shortform.entity.enums.SearchSortType;
import com.ssafy.backend.domain.shortform.service.ShortformFeedService;
import com.ssafy.backend.domain.shortform.service.ShortformLikeService;
import com.ssafy.backend.domain.shortform.service.ShortformSearchService;
import com.ssafy.backend.domain.shortform.service.ShortformViewService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "숏폼", description = "숏폼 피드, 검색, 좋아요, 조회수 API")
@RestController
@RequestMapping("/api/v1/shortforms")
@RequiredArgsConstructor
public class ShortformController {

    private final ShortformFeedService shortformFeedService;
    private final ShortformSearchService shortformSearchService;
    private final ShortformLikeService shortformLikeService;
    private final ShortformViewService shortformViewService;

    @Operation(
            summary = "숏폼 검색",
            description = "종목명 키워드로 숏폼을 검색합니다. POPULAR: 좋아요 많은 순, LATEST: 최신 순."
    )
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<CursorPageResponse<ShortformFeedItemResponse>>> search(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "검색 키워드 (종목명)", example = "삼성전자")
            @RequestParam String keyword,
            @Parameter(description = "정렬 기준", example = "POPULAR")
            @RequestParam(defaultValue = "POPULAR") SearchSortType sort,
            @Parameter(description = "커서 (첫 요청 시 생략)")
            @RequestParam(required = false) String cursor,
            @Parameter(description = "페이지 크기", example = "10")
            @RequestParam(defaultValue = "10") int size
    ) {
        return ApiResponses.ok(shortformSearchService.search(userId, keyword, sort, cursor, size));
    }

    @Operation(
            summary = "숏폼 피드 조회",
            description = "추천(RECOMMEND) / 팔로잉(FOLLOWING) / 공식(OFFICIAL) 탭별 숏폼 피드를 커서 기반 페이지네이션으로 반환합니다. " +
                          "RECOMMEND: 좋아요 3회 미만이면 인기순(콜드스타트), 3회 이상이면 종목 태그 가중치 기반 개인화 추천."
    )
    @GetMapping("/feed")
    public ResponseEntity<ApiResponse<CursorPageResponse<ShortformFeedItemResponse>>> getFeed(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "피드 탭", example = "RECOMMEND")
            @RequestParam(defaultValue = "RECOMMEND") FeedType type,
            @Parameter(description = "커서 (첫 요청 시 생략)", example = "1710000000")
            @RequestParam(required = false) String cursor,
            @Parameter(description = "페이지 크기", example = "10")
            @RequestParam(defaultValue = "10") int size
    ) {
        return ApiResponses.ok(shortformFeedService.getFeed(userId, type, cursor, size));
    }

    @Operation(
            summary = "조회수 증가",
            description = "숏폼 재생 시 호출합니다. 호출할 때마다 무조건 +1 증가합니다."
    )
    @PostMapping("/{shortformId}/view")
    public ResponseEntity<ApiResponse<ShortformViewResponse>> view(
            @Parameter(description = "숏폼 ID")
            @PathVariable String shortformId
    ) {
        return ApiResponses.ok(shortformViewService.view(shortformId));
    }

    @Operation(
            summary = "좋아요 토글",
            description = "숏폼 좋아요를 토글합니다. 좋아요 추가 시 종목 태그 가중치 +1, 취소 시 -1 (0 이하면 삭제)."
    )
    @PostMapping("/{shortformId}/like")
    public ResponseEntity<ApiResponse<ShortformLikeResponse>> toggleLike(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "숏폼 ID", example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable String shortformId
    ) {
        return ApiResponses.ok(shortformLikeService.toggle(shortformId, userId));
    }
}
