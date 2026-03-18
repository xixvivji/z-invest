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
    private String minuteCron = "0 */5 9-15 * * MON-FRI";
    private String fundamentalsCron = "0 0 18 * * MON-FRI";
    private String zone = "Asia/Seoul";
    private int dailyCount = 600;
    private int minuteCount = 390;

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
}
