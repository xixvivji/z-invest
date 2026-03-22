package com.ssafy.backend.domain.stock.entity;

public enum StockBatchJobType {
    DAILY_BACKFILL,
    MINUTE_BACKFILL,
    FUNDAMENTALS_SYNC
}
