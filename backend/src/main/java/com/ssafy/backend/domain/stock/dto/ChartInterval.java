package com.ssafy.backend.domain.stock.dto;

public enum ChartInterval {
    ONE_MINUTE,
    FIVE_MINUTE,
    FIFTEEN_MINUTE,
    DAILY,
    WEEKLY,
    MONTHLY;

    public boolean isMinuteBased() {
        return this == ONE_MINUTE || this == FIVE_MINUTE || this == FIFTEEN_MINUTE;
    }

    public int minuteStep() {
        return switch (this) {
            case ONE_MINUTE -> 1;
            case FIVE_MINUTE -> 5;
            case FIFTEEN_MINUTE -> 15;
            default -> throw new IllegalStateException("Minute step is only available for minute intervals.");
        };
    }
}
