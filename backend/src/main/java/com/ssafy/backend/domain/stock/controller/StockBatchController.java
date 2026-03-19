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

@Tag(name = "주식 배치", description = "종목 마스터 적재와 차트 백필을 수행하는 운영용 API입니다.")
@RestController
@RequestMapping("/api/v1/stocks/admin")
@RequiredArgsConstructor
public class StockBatchController {

    private final StockMasterImportService stockMasterImportService;
    private final StockBackfillService stockBackfillService;
    private final StockFundamentalSyncService stockFundamentalSyncService;

    @Operation(summary = "코스피 종목 마스터 적재", description = "코스피 종목 메타 정보를 읽어 신규 추가, 변경 반영, 비활성화를 수행합니다.")
    @PostMapping("/master/import")
    public ResponseEntity<ApiResponse<StockMasterImportResponse>> importKospiMaster() {
        return ApiResponses.ok(stockMasterImportService.importKospiMaster());
    }

    @Operation(summary = "일봉 백필 실행", description = "특정 종목 또는 전체 활성 종목의 일봉 데이터를 백필합니다.")
    @PostMapping("/backfill/daily")
    public ResponseEntity<ApiResponse<StockBackfillResponse>> backfillDaily(
            @Parameter(description = "특정 종목만 백필할 경우 종목코드", example = "005930")
            @RequestParam(required = false) String stockCode,
            @Parameter(description = "종목당 조회 개수", example = "600")
            @RequestParam(defaultValue = "600") int count
    ) {
        return ApiResponses.ok(stockBackfillService.backfillDaily(stockCode, count));
    }

    @Operation(summary = "분봉 백필 실행", description = "특정 종목 또는 전체 활성 종목의 분봉 데이터를 백필합니다.")
    @PostMapping("/backfill/minute")
    public ResponseEntity<ApiResponse<StockBackfillResponse>> backfillMinute(
            @Parameter(description = "특정 종목만 백필할 경우 종목코드", example = "005930")
            @RequestParam(required = false) String stockCode,
            @Parameter(description = "종목당 조회 개수", example = "390")
            @RequestParam(defaultValue = "390") int count
    ) {
        return ApiResponses.ok(stockBackfillService.backfillMinute(stockCode, count));
    }

    @Operation(summary = "특정 종목 일봉 백필", description = "단일 종목의 일봉 데이터만 빠르게 백필합니다.")
    @PostMapping("/{stockCode}/backfill/daily")
    public ResponseEntity<ApiResponse<StockBackfillResponse>> backfillDailyByStock(
            @Parameter(description = "종목코드", example = "005930")
            @PathVariable String stockCode,
            @Parameter(description = "조회 개수", example = "600")
            @RequestParam(defaultValue = "600") int count
    ) {
        return ApiResponses.ok(stockBackfillService.backfillDaily(stockCode, count));
    }

    @Operation(summary = "특정 종목 분봉 백필", description = "단일 종목의 분봉 데이터만 빠르게 백필합니다.")
    @PostMapping("/{stockCode}/backfill/minute")
    public ResponseEntity<ApiResponse<StockBackfillResponse>> backfillMinuteByStock(
            @Parameter(description = "종목코드", example = "005930")
            @PathVariable String stockCode,
            @Parameter(description = "조회 개수", example = "390")
            @RequestParam(defaultValue = "390") int count
    ) {
        return ApiResponses.ok(stockBackfillService.backfillMinute(stockCode, count));
    }

    @Operation(summary = "펀더멘털 지표 동기화", description = "KIS 52주 고저가와 DART 영업이익률을 계산해 DB에 저장합니다.")
    @PostMapping("/fundamentals/sync")
    public ResponseEntity<ApiResponse<StockFundamentalSyncResponse>> syncFundamentals(
            @Parameter(description = "특정 종목만 동기화할 경우 종목코드", example = "005930")
            @RequestParam(required = false) String stockCode
    ) {
        return ApiResponses.ok(stockFundamentalSyncService.sync(stockCode));
    }
}
