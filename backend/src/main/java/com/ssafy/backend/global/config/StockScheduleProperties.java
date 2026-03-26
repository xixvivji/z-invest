package com.ssafy.backend.global.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "stock.schedule")
public class StockScheduleProperties {
    private boolean masterEnabled = false;
    private boolean dailyEnabled = false;
    private boolean minuteEnabled = false;
    private boolean fundamentalsEnabled = false;
    private String masterCron = "0 0 2 * * MON-FRI";
    private String dailyCron = "0 0 17 * * MON-FRI";
    private String minuteCron = "0 */30 9-15 * * MON-FRI";
    private String fundamentalsCron = "0 0 18 * * MON-FRI";
    private String zone = "Asia/Seoul";
    private int dailyCount = 600;
    private int minuteCount = 390;
    private int dailyStockLimit = 1000;
    private int minuteStockLimit = 1000;
    private int fundamentalsStockLimit = 20;
    private long dailyDelayMillis = 250L;
    private long minuteDelayMillis = 400L;
    private long fundamentalsDelayMillis = 300L;

    public boolean isMasterEnabled() {
        return masterEnabled;
    }

    public void setMasterEnabled(boolean masterEnabled) {
        this.masterEnabled = masterEnabled;
    }

    public boolean isDailyEnabled() {
        return dailyEnabled;
    }

    public void setDailyEnabled(boolean dailyEnabled) {
        this.dailyEnabled = dailyEnabled;
    }

    public boolean isMinuteEnabled() {
        return minuteEnabled;
    }

    public void setMinuteEnabled(boolean minuteEnabled) {
        this.minuteEnabled = minuteEnabled;
    }

    public String getMasterCron() {
        return masterCron;
    }

    public void setMasterCron(String masterCron) {
        this.masterCron = masterCron;
    }

    public String getDailyCron() {
        return dailyCron;
    }

    public void setDailyCron(String dailyCron) {
        this.dailyCron = dailyCron;
    }

    public String getMinuteCron() {
        return minuteCron;
    }

    public void setMinuteCron(String minuteCron) {
        this.minuteCron = minuteCron;
    }

    public boolean isFundamentalsEnabled() {
        return fundamentalsEnabled;
    }

    public void setFundamentalsEnabled(boolean fundamentalsEnabled) {
        this.fundamentalsEnabled = fundamentalsEnabled;
    }

    public String getFundamentalsCron() {
        return fundamentalsCron;
    }

    public void setFundamentalsCron(String fundamentalsCron) {
        this.fundamentalsCron = fundamentalsCron;
    }

    public String getZone() {
        return zone;
    }

    public void setZone(String zone) {
        this.zone = zone;
    }

    public int getDailyCount() {
        return dailyCount;
    }

    public void setDailyCount(int dailyCount) {
        this.dailyCount = dailyCount;
    }

    public int getMinuteCount() {
        return minuteCount;
    }

    public void setMinuteCount(int minuteCount) {
        this.minuteCount = minuteCount;
    }

    public int getDailyStockLimit() {
        return dailyStockLimit;
    }

    public void setDailyStockLimit(int dailyStockLimit) {
        this.dailyStockLimit = dailyStockLimit;
    }

    public int getMinuteStockLimit() {
        return minuteStockLimit;
    }

    public void setMinuteStockLimit(int minuteStockLimit) {
        this.minuteStockLimit = minuteStockLimit;
    }

    public int getFundamentalsStockLimit() {
        return fundamentalsStockLimit;
    }

    public void setFundamentalsStockLimit(int fundamentalsStockLimit) {
        this.fundamentalsStockLimit = fundamentalsStockLimit;
    }

    public long getDailyDelayMillis() {
        return dailyDelayMillis;
    }

    public void setDailyDelayMillis(long dailyDelayMillis) {
        this.dailyDelayMillis = dailyDelayMillis;
    }

    public long getMinuteDelayMillis() {
        return minuteDelayMillis;
    }

    public void setMinuteDelayMillis(long minuteDelayMillis) {
        this.minuteDelayMillis = minuteDelayMillis;
    }

    public long getFundamentalsDelayMillis() {
        return fundamentalsDelayMillis;
    }

    public void setFundamentalsDelayMillis(long fundamentalsDelayMillis) {
        this.fundamentalsDelayMillis = fundamentalsDelayMillis;
    }
}
