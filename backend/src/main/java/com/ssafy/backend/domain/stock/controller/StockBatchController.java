package com.ssafy.backend.domain.stock.controller;

import com.ssafy.backend.domain.stock.dto.StockBackfillResponse;
import com.ssafy.backend.domain.stock.dto.StockFundamentalSyncResponse;
import com.ssafy.backend.domain.stock.dto.StockMasterImportResponse;
import com.ssafy.backend.domain.stock.service.StockBackfillService;
import com.ssafy.backend.domain.stock.service.StockFundamentalSyncService;
import com.ssafy.backend.domain.stock.service.StockMasterImportService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "주식 관리자", description = "주식 동기화와 백필 작업을 관리하는 관리자 API입니다.")
@RestController
@RequestMapping("/api/v1/stocks/admin")
@RequiredArgsConstructor
public class StockBatchController {

    private final StockMasterImportService stockMasterImportService;
    private final StockBackfillService stockBackfillService;
    private final StockFundamentalSyncService stockFundamentalSyncService;

    @Operation(summary = "종목 마스터 적재", description = "KOSPI 종목 마스터 원본을 로컬 데이터베이스로 적재합니다.")
    @PostMapping("/master/import")
    public ResponseEntity<ApiResponse<StockMasterImportResponse>> importKospiMaster() {
        return ApiResponses.ok(stockMasterImportService.importKospiMaster());
    }

    @Operation(summary = "일봉 백필", description = "여러 종목을 작은 배치로 나누어 보다 안정적으로 일봉 데이터를 적재합니다.")
    @PostMapping("/backfill/daily")
    public ResponseEntity<ApiResponse<StockBackfillResponse>> backfillDaily(
            @Parameter(description = "단일 종목 백필 대상 종목코드", example = "005930")
            @RequestParam(required = false) String stockCode,
            @Parameter(description = "종목별 요청 캔들 수", example = "120")
            @RequestParam(defaultValue = "120") int count,
            @Parameter(description = "이전 배치에서 마지막으로 처리한 종목코드", example = "005930")
            @RequestParam(required = false) String cursor,
            @Parameter(description = "이번 배치에서 처리할 종목 수", example = "20")
            @RequestParam(defaultValue = "20") int stockLimit,
            @Parameter(description = "종목 API 호출 간 대기 시간(밀리초)", example = "250")
            @RequestParam(defaultValue = "250") long delayMillis
    ) {
        return ApiResponses.ok(stockBackfillService.backfillDaily(stockCode, count, cursor, stockLimit, delayMillis));
    }

    @Operation(summary = "분봉 백필", description = "여러 종목을 작은 배치로 나누어 보다 안정적으로 분봉 데이터를 적재합니다.")
    @PostMapping("/backfill/minute")
    public ResponseEntity<ApiResponse<StockBackfillResponse>> backfillMinute(
            @Parameter(description = "단일 종목 백필 대상 종목코드", example = "005930")
            @RequestParam(required = false) String stockCode,
            @Parameter(description = "종목별 요청 캔들 수", example = "120")
            @RequestParam(defaultValue = "120") int count,
            @Parameter(description = "이전 배치에서 마지막으로 처리한 종목코드", example = "005930")
            @RequestParam(required = false) String cursor,
            @Parameter(description = "이번 배치에서 처리할 종목 수", example = "10")
            @RequestParam(defaultValue = "10") int stockLimit,
            @Parameter(description = "종목 API 호출 간 대기 시간(밀리초)", example = "400")
            @RequestParam(defaultValue = "400") long delayMillis
    ) {
        return ApiResponses.ok(stockBackfillService.backfillMinute(stockCode, count, cursor, stockLimit, delayMillis));
    }

    @Operation(summary = "단일 종목 일봉 백필", description = "하나의 종목코드에 대해 일봉 데이터를 적재합니다.")
    @PostMapping("/{stockCode}/backfill/daily")
    public ResponseEntity<ApiResponse<StockBackfillResponse>> backfillDailyByStock(
            @PathVariable String stockCode,
            @RequestParam(defaultValue = "120") int count
    ) {
        return ApiResponses.ok(stockBackfillService.backfillDaily(stockCode, count, null, 1, 0L));
    }

    @Operation(summary = "단일 종목 분봉 백필", description = "하나의 종목코드에 대해 분봉 데이터를 적재합니다.")
    @PostMapping("/{stockCode}/backfill/minute")
    public ResponseEntity<ApiResponse<StockBackfillResponse>> backfillMinuteByStock(
            @PathVariable String stockCode,
            @RequestParam(defaultValue = "120") int count
    ) {
        return ApiResponses.ok(stockBackfillService.backfillMinute(stockCode, count, null, 1, 0L));
    }

    @Operation(summary = "기본 지표 동기화", description = "여러 종목을 작은 배치로 나누어 보다 안정적으로 기본 지표를 동기화합니다.")
    @PostMapping("/fundamentals/sync")
    public ResponseEntity<ApiResponse<StockFundamentalSyncResponse>> syncFundamentals(
            @Parameter(description = "단일 종목 동기화 대상 종목코드", example = "005930")
            @RequestParam(required = false) String stockCode,
            @Parameter(description = "이전 배치에서 마지막으로 처리한 종목코드", example = "005930")
            @RequestParam(required = false) String cursor,
            @Parameter(description = "이번 배치에서 처리할 종목 수", example = "20")
            @RequestParam(defaultValue = "20") int stockLimit,
            @Parameter(description = "종목 API 호출 간 대기 시간(밀리초)", example = "300")
            @RequestParam(defaultValue = "300") long delayMillis
    ) {
        return ApiResponses.ok(stockFundamentalSyncService.sync(stockCode, cursor, stockLimit, delayMillis));
    }
}
