package com.ssafy.backend.domain.invest.recent.controller;

import com.ssafy.backend.domain.invest.recent.dto.RecentViewedStockResponse;
import com.ssafy.backend.domain.invest.recent.service.RecentViewedStockService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "최근조회", description = "최근 조회 종목 API")
@RestController
@RequestMapping("/api/v1/invest/recent")
@RequiredArgsConstructor
public class RecentViewedStockController {

    private final RecentViewedStockService recentViewedStockService;

    @Operation(summary = "최근조회 저장", description = "종목 상세 화면 진입 시 해당 종목을 최근 조회 목록에 기록합니다.")
    @PostMapping("/{stockCode}")
    public ResponseEntity<ApiResponse<Void>> saveRecentView(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "종목 코드", example = "005930")
            @PathVariable String stockCode
    ) {
        recentViewedStockService.saveRecentView(userId, stockCode);
        return ApiResponses.noContent();
    }

    @Operation(summary = "최근조회 목록", description = "현재 로그인한 사용자의 최근 조회 종목 목록을 최신순으로 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<RecentViewedStockResponse>>> getRecentViews(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(recentViewedStockService.getRecentViews(userId));
    }
}
