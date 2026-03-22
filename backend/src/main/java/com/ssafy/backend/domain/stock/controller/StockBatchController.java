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

@Tag(name = "Stock Admin", description = "Administrative endpoints for stock sync and backfill jobs")
@RestController
@RequestMapping("/api/v1/stocks/admin")
@RequiredArgsConstructor
public class StockBatchController {

    private final StockMasterImportService stockMasterImportService;
    private final StockBackfillService stockBackfillService;
    private final StockFundamentalSyncService stockFundamentalSyncService;

    @Operation(summary = "Import stock master", description = "Imports the KOSPI stock master source into the local database.")
    @PostMapping("/master/import")
    public ResponseEntity<ApiResponse<StockMasterImportResponse>> importKospiMaster() {
        return ApiResponses.ok(stockMasterImportService.importKospiMaster());
    }

    @Operation(summary = "Backfill daily candles", description = "Runs a safer daily candle backfill in small stock batches.")
    @PostMapping("/backfill/daily")
    public ResponseEntity<ApiResponse<StockBackfillResponse>> backfillDaily(
            @Parameter(description = "Target stock code for a single-stock backfill", example = "005930")
            @RequestParam(required = false) String stockCode,
            @Parameter(description = "Requested candle count per stock", example = "120")
            @RequestParam(defaultValue = "120") int count,
            @Parameter(description = "Last processed stock code from the previous batch", example = "005930")
            @RequestParam(required = false) String cursor,
            @Parameter(description = "How many stocks to process in this batch", example = "20")
            @RequestParam(defaultValue = "20") int stockLimit,
            @Parameter(description = "Delay between stock API calls in milliseconds", example = "250")
            @RequestParam(defaultValue = "250") long delayMillis
    ) {
        return ApiResponses.ok(stockBackfillService.backfillDaily(stockCode, count, cursor, stockLimit, delayMillis));
    }

    @Operation(summary = "Backfill minute candles", description = "Runs a safer minute candle backfill in small stock batches.")
    @PostMapping("/backfill/minute")
    public ResponseEntity<ApiResponse<StockBackfillResponse>> backfillMinute(
            @Parameter(description = "Target stock code for a single-stock backfill", example = "005930")
            @RequestParam(required = false) String stockCode,
            @Parameter(description = "Requested candle count per stock", example = "120")
            @RequestParam(defaultValue = "120") int count,
            @Parameter(description = "Last processed stock code from the previous batch", example = "005930")
            @RequestParam(required = false) String cursor,
            @Parameter(description = "How many stocks to process in this batch", example = "10")
            @RequestParam(defaultValue = "10") int stockLimit,
            @Parameter(description = "Delay between stock API calls in milliseconds", example = "400")
            @RequestParam(defaultValue = "400") long delayMillis
    ) {
        return ApiResponses.ok(stockBackfillService.backfillMinute(stockCode, count, cursor, stockLimit, delayMillis));
    }

    @Operation(summary = "Backfill daily candles for one stock", description = "Runs a daily backfill for a single stock code.")
    @PostMapping("/{stockCode}/backfill/daily")
    public ResponseEntity<ApiResponse<StockBackfillResponse>> backfillDailyByStock(
            @PathVariable String stockCode,
            @RequestParam(defaultValue = "120") int count
    ) {
        return ApiResponses.ok(stockBackfillService.backfillDaily(stockCode, count, null, 1, 0L));
    }

    @Operation(summary = "Backfill minute candles for one stock", description = "Runs a minute backfill for a single stock code.")
    @PostMapping("/{stockCode}/backfill/minute")
    public ResponseEntity<ApiResponse<StockBackfillResponse>> backfillMinuteByStock(
            @PathVariable String stockCode,
            @RequestParam(defaultValue = "120") int count
    ) {
        return ApiResponses.ok(stockBackfillService.backfillMinute(stockCode, count, null, 1, 0L));
    }

    @Operation(summary = "Sync fundamentals", description = "Runs a safer fundamentals sync in small stock batches.")
    @PostMapping("/fundamentals/sync")
    public ResponseEntity<ApiResponse<StockFundamentalSyncResponse>> syncFundamentals(
            @Parameter(description = "Target stock code for a single-stock sync", example = "005930")
            @RequestParam(required = false) String stockCode,
            @Parameter(description = "Last processed stock code from the previous batch", example = "005930")
            @RequestParam(required = false) String cursor,
            @Parameter(description = "How many stocks to process in this batch", example = "20")
            @RequestParam(defaultValue = "20") int stockLimit,
            @Parameter(description = "Delay between stock API calls in milliseconds", example = "300")
            @RequestParam(defaultValue = "300") long delayMillis
    ) {
        return ApiResponses.ok(stockFundamentalSyncService.sync(stockCode, cursor, stockLimit, delayMillis));
    }
}
