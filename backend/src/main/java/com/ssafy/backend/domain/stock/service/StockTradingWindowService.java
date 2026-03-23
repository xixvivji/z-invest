package com.ssafy.backend.domain.stock.service;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import org.springframework.stereotype.Service;

@Service
public class StockTradingWindowService {
    private static final ZoneId KST = ZoneId.of("Asia/Seoul");
    private static final LocalTime OPEN_TIME = LocalTime.of(8, 0);
    private static final LocalTime CLOSE_TIME = LocalTime.of(20, 0);

    public boolean isTradingAvailableNow() {
        LocalDateTime now = LocalDateTime.now(KST);
        DayOfWeek dayOfWeek = now.getDayOfWeek();
        if (dayOfWeek == DayOfWeek.SATURDAY || dayOfWeek == DayOfWeek.SUNDAY) {
            return false;
        }

        LocalTime currentTime = now.toLocalTime();
        return !currentTime.isBefore(OPEN_TIME) && currentTime.isBefore(CLOSE_TIME);
    }

    public String getTradingWindowMessage() {
        return "주식 주문은 한국시간 기준 평일 08:00부터 20:00까지만 가능합니다.";
    }
}
