package com.ssafy.backend.domain.stock.support;

import com.ssafy.backend.domain.stock.service.StockBackfillService;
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

        log.info("Starting scheduled KOSPI daily backfill.");
        stockBackfillService.backfillDaily(null, stockScheduleProperties.getDailyCount());
        log.info("Finished scheduled KOSPI daily backfill.");
    }

    @Scheduled(cron = "${stock.schedule.minute-cron:0 */5 9-15 * * MON-FRI}", zone = "${stock.schedule.zone:Asia/Seoul}")
    public void backfillMinuteCandles() {
        if (!stockScheduleProperties.isMinuteEnabled()) {
            return;
        }

        log.info("Starting scheduled KOSPI minute backfill.");
        stockBackfillService.backfillMinute(null, stockScheduleProperties.getMinuteCount());
        log.info("Finished scheduled KOSPI minute backfill.");
    }

    @Scheduled(cron = "${stock.schedule.fundamentals-cron:0 0 18 * * MON-FRI}", zone = "${stock.schedule.zone:Asia/Seoul}")
    public void syncFundamentals() {
        if (!stockScheduleProperties.isFundamentalsEnabled()) {
            return;
        }

        log.info("Starting scheduled KOSPI fundamentals sync.");
        stockFundamentalSyncService.sync(null);
        log.info("Finished scheduled KOSPI fundamentals sync.");
    }
}
