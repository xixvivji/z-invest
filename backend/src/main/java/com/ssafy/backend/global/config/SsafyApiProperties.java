package com.ssafy.backend.global.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "ssafy.api")
@Data
public class SsafyApiProperties {
    private String baseUrl;
    private String apiKey;
    private String institutionCode;
    private String fintechAppNo;
    private String userId;
    private String userKey;
    private String accountTypeUniqueNo;
    private String allowedOrigins;
}
