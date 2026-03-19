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
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "AI Reports", description = "Endpoints for trade, shortform, and stock detail AI reports.")
@RestController
@RequestMapping("/api/v1/ai-reports")
@RequiredArgsConstructor
public class AiReportController {
    private final AiReportService aiReportService;

    @Operation(summary = "Generate trade report", description = "Build the AI report shown before a buy or sell action.")
    @PostMapping("/trade")
    public ResponseEntity<ApiResponse<TradeReportResponse>> generateTradeReport(
            @Valid @RequestBody TradeReportRequest request
    ) {
        return ApiResponses.ok(aiReportService.generateTradeReport(request));
    }

    @Operation(summary = "Get shortform report", description = "Build the AI report for a shortform summary modal.")
    @GetMapping("/shortforms/{shortformId}")
    public ResponseEntity<ApiResponse<ShortformReportResponse>> getShortformReport(
            @Parameter(description = "Shortform identifier", example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable String shortformId,
            @Parameter(description = "Force refresh news cache", example = "false")
            @RequestParam(defaultValue = "false") boolean forceRefresh
    ) {
        return ApiResponses.ok(aiReportService.getShortformReport(shortformId, forceRefresh));
    }

    @Operation(summary = "Get stock detail report", description = "Build the detailed AI report for a stock page.")
    @GetMapping("/stocks/{stockCode}")
    public ResponseEntity<ApiResponse<StockDetailReportResponse>> getStockDetailReport(
            @Parameter(description = "Stock code", example = "005930")
            @PathVariable String stockCode,
            @Parameter(description = "Force refresh news cache", example = "false")
            @RequestParam(defaultValue = "false") boolean forceRefresh
    ) {
        return ApiResponses.ok(aiReportService.getStockDetailReport(stockCode, forceRefresh));
    }
}
