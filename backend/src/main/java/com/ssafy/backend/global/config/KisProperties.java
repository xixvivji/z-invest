package com.ssafy.backend.global.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "kis")
public class KisProperties {
    private String baseUrl;
    private String appKey;
    private String appSecret;
    private String trId;
    private String trIdQuote;
    private String trIdIntradayDaily;
    private String pathIntraday;
    private String pathIntradayDaily;
    private String wsUrl;
    private boolean mockMode = false;

    public String getBaseUrl() {
        return baseUrl;
    }

    public void setBaseUrl(String baseUrl) {
        this.baseUrl = baseUrl;
    }

    public String getAppKey() {
        return appKey;
    }

    public void setAppKey(String appKey) {
        this.appKey = appKey;
    }

    public String getAppSecret() {
        return appSecret;
    }

    public void setAppSecret(String appSecret) {
        this.appSecret = appSecret;
    }

    public String getTrId() {
        return trId;
    }

    public void setTrId(String trId) {
        this.trId = trId;
    }

    public String getTrIdQuote() {
        return trIdQuote;
    }

    public void setTrIdQuote(String trIdQuote) {
        this.trIdQuote = trIdQuote;
    }

    public String getTrIdIntradayDaily() {
        return trIdIntradayDaily;
    }

    public void setTrIdIntradayDaily(String trIdIntradayDaily) {
        this.trIdIntradayDaily = trIdIntradayDaily;
    }

    public String getPathIntraday() {
        return pathIntraday;
    }

    public void setPathIntraday(String pathIntraday) {
        this.pathIntraday = pathIntraday;
    }

    public String getPathIntradayDaily() {
        return pathIntradayDaily;
    }

    public void setPathIntradayDaily(String pathIntradayDaily) {
        this.pathIntradayDaily = pathIntradayDaily;
    }

    public String getWsUrl() {
        return wsUrl;
    }

    public void setWsUrl(String wsUrl) {
        this.wsUrl = wsUrl;
    }

    public boolean isMockMode() {
        return mockMode;
    }

    public void setMockMode(boolean mockMode) {
        this.mockMode = mockMode;
    }

    public boolean isConfigured() {
        return appKey != null && !appKey.isEmpty()
                && appSecret != null && !appSecret.isEmpty();
    }
}