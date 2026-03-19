package com.ssafy.backend.global.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "stock.master")
public class StockMasterProperties {
    private String kospiSourceUrl = "https://kind.krx.co.kr/corpgeneral/corpList.do?method=download&marketType=stockMkt";
    private String kospiFallbackSourceUrl;
    private String localPath;
    private String charset = "EUC-KR";
    private String userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36";
    private String referer = "https://kind.krx.co.kr/corpgeneral/corpList.do?method=loadInitPage";
    private String acceptLanguage = "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7";

    public String getKospiSourceUrl() {
        return kospiSourceUrl;
    }

    public void setKospiSourceUrl(String kospiSourceUrl) {
        this.kospiSourceUrl = kospiSourceUrl;
    }

    public String getLocalPath() {
        return localPath;
    }

    public void setLocalPath(String localPath) {
        this.localPath = localPath;
    }

    public String getKospiFallbackSourceUrl() {
        return kospiFallbackSourceUrl;
    }

    public void setKospiFallbackSourceUrl(String kospiFallbackSourceUrl) {
        this.kospiFallbackSourceUrl = kospiFallbackSourceUrl;
    }

    public String getCharset() {
        return charset;
    }

    public void setCharset(String charset) {
        this.charset = charset;
    }

    public String getUserAgent() {
        return userAgent;
    }

    public void setUserAgent(String userAgent) {
        this.userAgent = userAgent;
    }

    public String getReferer() {
        return referer;
    }

    public void setReferer(String referer) {
        this.referer = referer;
    }

    public String getAcceptLanguage() {
        return acceptLanguage;
    }

    public void setAcceptLanguage(String acceptLanguage) {
        this.acceptLanguage = acceptLanguage;
    }
}
