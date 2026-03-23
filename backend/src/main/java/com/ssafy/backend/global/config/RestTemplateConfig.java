package com.ssafy.backend.global.config;

import java.time.Duration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;

@Configuration
public class RestTemplateConfig {
    private final AiReportProperties aiReportProperties;

    public RestTemplateConfig(AiReportProperties aiReportProperties) {
        this.aiReportProperties = aiReportProperties;
    }

    @Bean
    public RestTemplate restTemplate(RestTemplateBuilder builder) {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout((int) Duration.ofSeconds(5).toMillis());
        requestFactory.setReadTimeout((int) Duration.ofSeconds(20).toMillis());

        return builder
                .requestFactory(() -> requestFactory)
                .build();
    }

    @Bean("aiReportRestTemplate")
    public RestTemplate aiReportRestTemplate(RestTemplateBuilder builder) {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout((int) Duration.ofSeconds(aiReportProperties.getConnectTimeoutSeconds()).toMillis());
        requestFactory.setReadTimeout((int) Duration.ofSeconds(aiReportProperties.getReadTimeoutSeconds()).toMillis());

        return builder
                .requestFactory(() -> requestFactory)
                .build();
    }

    @Bean("sttRestTemplate")
    public RestTemplate sttRestTemplate(RestTemplateBuilder builder) {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout((int) Duration.ofSeconds(5).toMillis());
        requestFactory.setReadTimeout((int) Duration.ofMinutes(5).toMillis());

        return builder
                .requestFactory(() -> requestFactory)
                .build();
    }
}
