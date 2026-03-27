package com.ssafy.backend.domain.shortform.controller;

import com.ssafy.backend.domain.shortform.dto.CursorPageResponse;
import com.ssafy.backend.domain.shortform.dto.ShortformFeedItemResponse;
import com.ssafy.backend.domain.shortform.dto.ShortformLikeResponse;
import com.ssafy.backend.domain.shortform.dto.ShortformViewResponse;
import com.ssafy.backend.domain.shortform.entity.enums.FeedType;
import com.ssafy.backend.domain.shortform.entity.enums.SearchSortType;
import com.ssafy.backend.domain.shortform.service.ShortformFeedService;
import com.ssafy.backend.domain.shortform.service.ShortformLikeService;
import com.ssafy.backend.domain.shortform.service.ShortformManageService;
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
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "shortform", description = "Shortform feed, search, like, and view APIs")
@RestController
@RequestMapping("/api/v1/shortforms")
@RequiredArgsConstructor
public class ShortformController {

    private final ShortformFeedService shortformFeedService;
    private final ShortformSearchService shortformSearchService;
    private final ShortformLikeService shortformLikeService;
    private final ShortformViewService shortformViewService;
    private final ShortformManageService shortformManageService;

    @Operation(
            summary = "Search shortforms",
            description = "Search shortforms by stock name keyword. POPULAR sorts by likes, LATEST sorts by recency."
    )
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<CursorPageResponse<ShortformFeedItemResponse>>> search(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "Search keyword", example = "삼성전자")
            @RequestParam String keyword,
            @Parameter(description = "Sort type", example = "POPULAR")
            @RequestParam(defaultValue = "POPULAR") SearchSortType sort,
            @Parameter(description = "Cursor for pagination")
            @RequestParam(required = false) String cursor,
            @Parameter(description = "Page size", example = "10")
            @RequestParam(defaultValue = "10") int size
    ) {
        return ApiResponses.ok(shortformSearchService.search(userId, keyword, sort, cursor, size));
    }

    @Operation(
            summary = "Get shortform feed",
            description = "Returns shortform feed for RECOMMEND, FOLLOWING, or OFFICIAL using cursor pagination."
    )
    @GetMapping("/feed")
    public ResponseEntity<ApiResponse<CursorPageResponse<ShortformFeedItemResponse>>> getFeed(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "Feed type", example = "RECOMMEND")
            @RequestParam(defaultValue = "RECOMMEND") FeedType type,
            @Parameter(description = "Cursor for pagination")
            @RequestParam(required = false) String cursor,
            @Parameter(description = "Page size", example = "10")
            @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Uploader ID (required for PROFILE feed type)")
            @RequestParam(required = false) Long uploaderId
    ) {
        return ApiResponses.ok(shortformFeedService.getFeed(userId, type, cursor, size, uploaderId));
    }

    @Operation(
            summary = "Increase shortform view count",
            description = "Increments the view count when the shortform is exposed."
    )
    @PostMapping("/{shortformId}/view")
    public ResponseEntity<ApiResponse<ShortformViewResponse>> view(
            @Parameter(description = "Shortform ID")
            @PathVariable String shortformId
    ) {
        return ApiResponses.ok(shortformViewService.view(shortformId));
    }

    @Operation(
            summary = "Toggle shortform like",
            description = "Adds or removes a like for the shortform."
    )
    @PostMapping("/{shortformId}/like")
    public ResponseEntity<ApiResponse<ShortformLikeResponse>> toggleLike(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "Shortform ID", example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable String shortformId
    ) {
        return ApiResponses.ok(shortformLikeService.toggle(shortformId, userId));
    }

    @Operation(
            summary = "Delete shortform",
            description = "Deletes a shortform uploaded by the authenticated user."
    )
    @DeleteMapping("/{shortformId}")
    public ResponseEntity<ApiResponse<Void>> deleteShortform(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "Shortform ID", example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable String shortformId
    ) {
        shortformManageService.deleteShortform(shortformId, userId);
        return ApiResponses.noContent();
    }
}
