package com.ssafy.backend.domain.invest.holding.controller;

import com.ssafy.backend.domain.invest.holding.dto.HoldingResponse;
import com.ssafy.backend.domain.invest.holding.dto.PortfolioDashboardResponse;
import com.ssafy.backend.domain.invest.holding.dto.PortfolioSummaryResponse;
import com.ssafy.backend.domain.invest.holding.service.HoldingService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "보유종목", description = "보유 종목 및 포트폴리오 API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class HoldingController {

    private final HoldingService holdingService;

    @Operation(summary = "보유 종목 목록", description = "현재 로그인한 사용자의 보유 종목 목록과 평가 정보를 조회합니다.")
    @GetMapping("/invest/holdings")
    public ResponseEntity<ApiResponse<List<HoldingResponse>>> getHoldings(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(holdingService.getHoldings(userId));
    }

    @Operation(summary = "포트폴리오 요약", description = "총 평가금액, 총 매입금액, 손익, 수익률을 요약해서 조회합니다.")
    @GetMapping("/portfolio/summary")
    public ResponseEntity<ApiResponse<PortfolioSummaryResponse>> getPortfolioSummary(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(holdingService.getPortfolioSummary(userId));
    }

    @Operation(summary = "포트폴리오 홈 대시보드", description = "총자산, 차트, 자산 비중, 대표 보유종목, 참여 중인 그룹 포트폴리오 카드를 함께 조회합니다.")
    @GetMapping("/portfolio/dashboard")
    public ResponseEntity<ApiResponse<PortfolioDashboardResponse>> getPortfolioDashboard(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(holdingService.getPortfolioDashboard(userId));
    }
}
