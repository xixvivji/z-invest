package com.ssafy.backend.domain.stock.controller;

import com.ssafy.backend.domain.stock.dto.ChartInterval;
import com.ssafy.backend.domain.stock.dto.StockChartResponse;
import com.ssafy.backend.domain.stock.dto.StockDetailResponse;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.dto.StockSearchResponse;
import com.ssafy.backend.domain.stock.service.StockService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "주식", description = "종목 검색, 종목 상세, 현재가, 차트 조회 API입니다.")
@RestController
@RequestMapping("/api/v1/stocks")
@RequiredArgsConstructor
public class StockController {

    private final StockService stockService;

    @Operation(summary = "종목 검색", description = "종목명 또는 종목코드로 종목을 검색합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<StockSearchResponse>>> search(
            @Parameter(description = "검색어 또는 종목코드", example = "삼성전자")
            @RequestParam(required = false, defaultValue = "") String keyword
    ) {
        return ApiResponses.ok(stockService.search(keyword));
    }

    @Operation(summary = "종목 상세 조회", description = "종목의 기본 정보와 확장 지표를 조회합니다.")
    @GetMapping("/{stockCode}")
    public ResponseEntity<ApiResponse<StockDetailResponse>> detail(
            @Parameter(description = "종목코드", example = "005930")
            @PathVariable String stockCode
    ) {
        return ApiResponses.ok(stockService.getDetail(stockCode));
    }

    @Operation(summary = "현재가 조회", description = "종목의 현재가와 시세 요약 정보를 조회합니다.")
    @GetMapping("/{stockCode}/price")
    public ResponseEntity<ApiResponse<StockPriceResponse>> price(
            @Parameter(description = "종목코드", example = "005930")
            @PathVariable String stockCode
    ) {
        return ApiResponses.ok(stockService.getCurrentPrice(stockCode));
    }

    @Operation(summary = "차트 조회", description = "종목의 일봉 또는 분봉 차트 데이터를 조회합니다.")
    @GetMapping("/{stockCode}/candles")
    public ResponseEntity<ApiResponse<StockChartResponse>> candles(
            @Parameter(description = "종목코드", example = "005930")
            @PathVariable String stockCode,
            @Parameter(description = "차트 구간", example = "DAILY")
            @RequestParam(defaultValue = "DAILY") ChartInterval interval,
            @Parameter(description = "조회할 캔들 수", example = "30")
            @RequestParam(defaultValue = "30") int count
    ) {
        return ApiResponses.ok(stockService.getChart(stockCode, interval, count));
    }
}
