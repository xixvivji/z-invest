package com.ssafy.backend.domain.stock.support;

import com.ssafy.backend.domain.stock.service.StockBackfillService;
import com.ssafy.backend.domain.stock.service.StockMasterImportService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
@RequiredArgsConstructor
public class StockBatchRunner implements ApplicationRunner {

    private final StockMasterImportService stockMasterImportService;
    private final StockBackfillService stockBackfillService;

    @Override
    public void run(ApplicationArguments args) {
        if (!args.containsOption("stock.job")) {
            return;
        }

        String job = firstOption(args, "stock.job");
        String stockCode = firstOption(args, "stock.code");
        int count = parseInt(firstOption(args, "stock.count"), 0);

        if ("master-import".equalsIgnoreCase(job)) {
            stockMasterImportService.importKospiMaster();
            return;
        }
        if ("daily-backfill".equalsIgnoreCase(job)) {
            stockBackfillService.backfillDaily(stockCode, count > 0 ? count : 600);
            return;
        }
        if ("minute-backfill".equalsIgnoreCase(job)) {
            stockBackfillService.backfillMinute(stockCode, count > 0 ? count : 390);
        }
    }

    private String firstOption(ApplicationArguments args, String name) {
        if (!args.containsOption(name) || args.getOptionValues(name) == null || args.getOptionValues(name).isEmpty()) {
            return "";
        }
        return args.getOptionValues(name).get(0);
    }

    private int parseInt(String raw, int fallback) {
        if (!StringUtils.hasText(raw)) {
            return fallback;
        }
        try {
            return Integer.parseInt(raw);
        } catch (NumberFormatException exception) {
            return fallback;
        }
    }
}
