package com.ssafy.backend.domain.stock.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "Stock fundamentals sync result")
public class StockFundamentalSyncResponse {

    @Schema(description = "Target market", example = "KOSPI")
    private String market;

    @Schema(description = "Requested stock code when a single stock was targeted", example = "005930")
    private String requestedStockCode;

    @Schema(description = "Number of stocks included in this run", example = "20")
    private int stockCount;

    @Schema(description = "Updated 52-week high/low fields count", example = "20")
    private int fiftyTwoWeekUpdatedCount;

    @Schema(description = "Updated operating profit margin fields count", example = "18")
    private int operatingProfitMarginUpdatedCount;

    @Schema(description = "Number of stocks saved", example = "20")
    private int savedCount;

    @Schema(description = "Number of stocks processed in this batch", example = "20")
    private int processedStockCount;

    @Schema(description = "Last processed stock code for the next batch cursor", example = "005930")
    private String nextStockCode;

    @Schema(description = "Whether more stocks remain after this batch", example = "true")
    private boolean hasMore;

    @Schema(description = "Execution timestamp", example = "2026-03-23T00:30:00")
    private LocalDateTime executedAt;
}
