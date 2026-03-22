package com.ssafy.backend.domain.stock.support;

import com.ssafy.backend.domain.stock.dto.StockBackfillResponse;
import com.ssafy.backend.domain.stock.dto.StockFundamentalSyncResponse;
import com.ssafy.backend.domain.stock.entity.StockBatchJobType;
import com.ssafy.backend.domain.stock.service.StockBackfillService;
import com.ssafy.backend.domain.stock.service.StockBatchJobStateService;
import com.ssafy.backend.domain.stock.service.StockFundamentalSyncService;
import com.ssafy.backend.domain.stock.service.StockMasterImportService;
import com.ssafy.backend.global.config.StockScheduleProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class StockScheduler {

    private final StockScheduleProperties stockScheduleProperties;
    private final StockMasterImportService stockMasterImportService;
    private final StockBackfillService stockBackfillService;
    private final StockFundamentalSyncService stockFundamentalSyncService;
    private final StockBatchJobStateService stockBatchJobStateService;

    @Scheduled(cron = "${stock.schedule.master-cron:0 0 2 * * MON-FRI}", zone = "${stock.schedule.zone:Asia/Seoul}")
    public void syncKospiMaster() {
        if (!stockScheduleProperties.isMasterEnabled()) {
            return;
        }

        log.info("Starting scheduled KOSPI master sync.");
        stockMasterImportService.importKospiMaster();
        log.info("Finished scheduled KOSPI master sync.");
    }

    @Scheduled(cron = "${stock.schedule.daily-cron:0 0 17 * * MON-FRI}", zone = "${stock.schedule.zone:Asia/Seoul}")
    public void backfillDailyCandles() {
        if (!stockScheduleProperties.isDailyEnabled()) {
            return;
        }

        runDailyBatch();
    }

    @Scheduled(cron = "${stock.schedule.minute-cron:0 */5 9-15 * * MON-FRI}", zone = "${stock.schedule.zone:Asia/Seoul}")
    public void backfillMinuteCandles() {
        if (!stockScheduleProperties.isMinuteEnabled()) {
            return;
        }

        runMinuteBatch();
    }

    @Scheduled(cron = "${stock.schedule.fundamentals-cron:0 0 18 * * MON-FRI}", zone = "${stock.schedule.zone:Asia/Seoul}")
    public void syncFundamentals() {
        if (!stockScheduleProperties.isFundamentalsEnabled()) {
            return;
        }

        runFundamentalsBatch();
    }

    private void runDailyBatch() {
        StockBatchJobType jobType = StockBatchJobType.DAILY_BACKFILL;
        String cursor = stockBatchJobStateService.getCursor(jobType);
        if (!stockBatchJobStateService.start(jobType)) {
            return;
        }
        try {
            log.info("Starting scheduled KOSPI daily backfill batch: cursor={}", cursor);
            StockBackfillResponse response = stockBackfillService.backfillDaily(
                    null,
                    stockScheduleProperties.getDailyCount(),
                    cursor,
                    stockScheduleProperties.getDailyStockLimit(),
                    stockScheduleProperties.getDailyDelayMillis()
            );
            stockBatchJobStateService.complete(
                    jobType,
                    response.getNextStockCode(),
                    response.isHasMore(),
                    "processed=" + response.getProcessedStockCount() + ", saved=" + response.getSavedCount()
            );
            log.info("Finished scheduled KOSPI daily backfill batch: processed={}, saved={}, next={}, hasMore={}",
                    response.getProcessedStockCount(),
                    response.getSavedCount(),
                    response.getNextStockCode(),
                    response.isHasMore());
        } catch (RuntimeException exception) {
            stockBatchJobStateService.fail(jobType, exception.getMessage());
            throw exception;
        }
    }

    private void runMinuteBatch() {
        StockBatchJobType jobType = StockBatchJobType.MINUTE_BACKFILL;
        String cursor = stockBatchJobStateService.getCursor(jobType);
        if (!stockBatchJobStateService.start(jobType)) {
            return;
        }
        try {
            log.info("Starting scheduled KOSPI minute backfill batch: cursor={}", cursor);
            StockBackfillResponse response = stockBackfillService.backfillMinute(
                    null,
                    stockScheduleProperties.getMinuteCount(),
                    cursor,
                    stockScheduleProperties.getMinuteStockLimit(),
                    stockScheduleProperties.getMinuteDelayMillis()
            );
            stockBatchJobStateService.complete(
                    jobType,
                    response.getNextStockCode(),
                    response.isHasMore(),
                    "processed=" + response.getProcessedStockCount() + ", saved=" + response.getSavedCount()
            );
            log.info("Finished scheduled KOSPI minute backfill batch: processed={}, saved={}, next={}, hasMore={}",
                    response.getProcessedStockCount(),
                    response.getSavedCount(),
                    response.getNextStockCode(),
                    response.isHasMore());
        } catch (RuntimeException exception) {
            stockBatchJobStateService.fail(jobType, exception.getMessage());
            throw exception;
        }
    }

    private void runFundamentalsBatch() {
        StockBatchJobType jobType = StockBatchJobType.FUNDAMENTALS_SYNC;
        String cursor = stockBatchJobStateService.getCursor(jobType);
        if (!stockBatchJobStateService.start(jobType)) {
            return;
        }
        try {
            log.info("Starting scheduled KOSPI fundamentals sync batch: cursor={}", cursor);
            StockFundamentalSyncResponse response = stockFundamentalSyncService.sync(
                    null,
                    cursor,
                    stockScheduleProperties.getFundamentalsStockLimit(),
                    stockScheduleProperties.getFundamentalsDelayMillis()
            );
            stockBatchJobStateService.complete(
                    jobType,
                    response.getNextStockCode(),
                    response.isHasMore(),
                    "processed=" + response.getProcessedStockCount() + ", saved=" + response.getSavedCount()
            );
            log.info("Finished scheduled KOSPI fundamentals sync batch: processed={}, saved={}, next={}, hasMore={}",
                    response.getProcessedStockCount(),
                    response.getSavedCount(),
                    response.getNextStockCode(),
                    response.isHasMore());
        } catch (RuntimeException exception) {
            stockBatchJobStateService.fail(jobType, exception.getMessage());
            throw exception;
        }
    }
}
