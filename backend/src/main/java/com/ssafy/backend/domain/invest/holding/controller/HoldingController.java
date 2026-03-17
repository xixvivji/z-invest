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

@Tag(name = "보유종목", description = "보유종목, 포트폴리오 요약, 대시보드 정보를 조회하는 API입니다.")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class HoldingController {

    private final HoldingService holdingService;

    @Operation(
            summary = "보유종목 목록 조회",
            description = "현재 로그인한 사용자의 보유종목 목록을 조회합니다."
    )
    @GetMapping("/invest/holdings")
    public ResponseEntity<ApiResponse<List<HoldingResponse>>> getHoldings(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(holdingService.getHoldings(userId));
    }

    @Operation(
            summary = "포트폴리오 요약 조회",
            description = "총 평가금액, 총 매입금액, 손익, 수익률, 주문 가능 현금 등의 요약 정보를 조회합니다."
    )
    @GetMapping("/portfolio/summary")
    public ResponseEntity<ApiResponse<PortfolioSummaryResponse>> getPortfolioSummary(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(holdingService.getPortfolioSummary(userId));
    }

    @Operation(
            summary = "포트폴리오 대시보드 조회",
            description = "포트폴리오 홈 화면에 필요한 카드, 차트, 대표 보유종목, 참여 그룹 정보를 조회합니다."
    )
    @GetMapping("/portfolio/dashboard")
    public ResponseEntity<ApiResponse<PortfolioDashboardResponse>> getPortfolioDashboard(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(holdingService.getPortfolioDashboard(userId));
    }
}
