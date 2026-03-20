package com.ssafy.backend.domain.aireport.controller;

import com.ssafy.backend.domain.aireport.dto.ShortformReportResponse;
import com.ssafy.backend.domain.aireport.dto.StockDetailReportResponse;
import com.ssafy.backend.domain.aireport.dto.TradeReportRequest;
import com.ssafy.backend.domain.aireport.dto.TradeReportResponse;
import com.ssafy.backend.domain.aireport.service.AiReportService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "AI 리포트", description = "매수/매도 판단, 숏폼 분석, 종목 상세 분석용 AI 리포트를 제공하는 API입니다.")
@RestController
@RequestMapping("/api/v1/ai-reports")
@RequiredArgsConstructor
public class AiReportController {
    private final AiReportService aiReportService;

    @Operation(summary = "매매 전 AI 리포트 생성", description = "매수 또는 매도 전에 표시할 AI 리포트를 생성합니다.")
    @PostMapping("/trade")
    public ResponseEntity<ApiResponse<TradeReportResponse>> generateTradeReport(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody TradeReportRequest request
    ) {
        return ApiResponses.ok(aiReportService.generateTradeReport(userId, request));
    }

    @Operation(summary = "숏폼 AI 리포트 조회", description = "숏폼 요약 모달에 표시할 AI 리포트를 생성합니다.")
    @GetMapping("/shortforms/{shortformId}")
    public ResponseEntity<ApiResponse<ShortformReportResponse>> getShortformReport(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "숏폼 식별자", example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable String shortformId,
            @Parameter(description = "뉴스 캐시를 강제로 새로고침할지 여부", example = "false")
            @RequestParam(defaultValue = "false") boolean forceRefresh
    ) {
        return ApiResponses.ok(aiReportService.getShortformReport(userId, shortformId, forceRefresh));
    }

    @Operation(summary = "종목 상세 AI 리포트 조회", description = "종목 상세 페이지에 표시할 AI 리포트를 생성합니다.")
    @GetMapping("/stocks/{stockCode}")
    public ResponseEntity<ApiResponse<StockDetailReportResponse>> getStockDetailReport(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "종목 코드", example = "005930")
            @PathVariable String stockCode,
            @Parameter(description = "뉴스 캐시를 강제로 새로고침할지 여부", example = "false")
            @RequestParam(defaultValue = "false") boolean forceRefresh
    ) {
        return ApiResponses.ok(aiReportService.getStockDetailReport(userId, stockCode, forceRefresh));
    }
}
