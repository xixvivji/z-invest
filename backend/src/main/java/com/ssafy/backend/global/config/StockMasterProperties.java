package com.ssafy.backend.global.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "stock.master")
public class StockMasterProperties {
    private String kospiSourceUrl = "https://kind.krx.co.kr/corpgeneral/corpList.do?method=download&marketType=stockMkt";
    private String localPath;
    private String charset = "EUC-KR";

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

    public String getCharset() {
        return charset;
    }

    public void setCharset(String charset) {
        this.charset = charset;
    }
}
