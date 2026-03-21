package com.ssafy.backend.global.config;

import com.ssafy.backend.global.security.properties.CorsProperties;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class CorsConfig { // cors 허용 규칙 프론트, 백엔드 도메인이 다르면 브라우저가 기본적으로 허용 X
    private final CorsProperties corsProperties;

    public CorsConfig(CorsProperties corsProperties) {
        this.corsProperties = corsProperties;
    } // 외부 설정값을 코드에 연결

    @Bean
    public CorsConfigurationSource corsConfigurationSource() { //Spring Security/Spring MVC가 사용할 CORS 설정 소스 생성 메서드.
        CorsConfiguration configuration = new CorsConfiguration(); // 실제 CORS 규칙 담는 객체 생성.
        configuration.setAllowedOriginPatterns(
                defaultIfEmpty(corsProperties.allowedOriginPatterns(),
                        List.of("*"))); //허용 Origin 패턴 설정. 프로퍼티 값이 비어있으면 * 사용.
        configuration.setAllowedMethods(defaultIfEmpty(corsProperties.allowedMethods(),
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")));
        configuration.setAllowedHeaders(
                defaultIfEmpty(corsProperties.allowedHeaders(), List.of("*")));
        configuration.setAllowCredentials(corsProperties.allowCredentials()); // 추후 허용 도메인으로 변경예정
        configuration.setExposedHeaders(
                List.of("Authorization")); // 브라우저 JS가 응답 헤더 중 Authorization 값을 읽을 수 있게 공개.

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    private List<String> defaultIfEmpty(List<String> source, List<String> defaults) {
        return source == null || source.isEmpty() ? defaults : source;
    }
}
