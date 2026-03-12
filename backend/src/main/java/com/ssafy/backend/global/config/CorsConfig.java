package com.ssafy.backend.global.config;

import com.ssafy.backend.global.security.properties.CorsProperties;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class CorsConfig {
    private final CorsProperties corsProperties;

    public CorsConfig(CorsProperties corsProperties) {
        this.corsProperties = corsProperties;
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(defaultIfEmpty(corsProperties.allowedOriginPatterns(), List.of("*")));
        configuration.setAllowedMethods(defaultIfEmpty(corsProperties.allowedMethods(), List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")));
        configuration.setAllowedHeaders(defaultIfEmpty(corsProperties.allowedHeaders(), List.of("*")));
        configuration.setAllowCredentials(corsProperties.allowCredentials());
        configuration.setExposedHeaders(List.of("Authorization"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    private List<String> defaultIfEmpty(List<String> source, List<String> defaults) {
        return source == null || source.isEmpty() ? defaults : source;
    }
}
// 추후 프론트 도메인, exposed headers, credentials 정책을 환경별로 세분화할 수 있도록 개선 예정

