package com.ssafy.backend.global.config;

import com.ssafy.backend.global.security.filter.JwtAuthenticationFilter;
import com.ssafy.backend.global.security.handler.CustomAccessDeniedHandler;
import com.ssafy.backend.global.security.handler.CustomAuthenticationEntryPoint;
import com.ssafy.backend.global.security.properties.AuthProperties;
import com.ssafy.backend.global.security.properties.CorsProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableConfigurationProperties({AuthProperties.class, CorsProperties.class})
public class SecurityConfig {
    private static final String[] PUBLIC_URLS = {
            "/actuator/health", // 헬스체크 엔드포인트는 인증 없이 접근 가능하도록 설정
            "/actuator/info",   // 서버 기존 정보 확인용
            "/api/v1/auth/**", // 로그인, 회원가입, 토큰 재발급등 인증API는 인증 없이 접근 가능하도록 설정
            "/ws/**",
            "/swagger-ui/**", // Swagger UI는 인증 없이 접근 가능하도록 설정
            "/v3/api-docs/**" // OpenAPI 명세 엔드포인트는 인증 없이 접근 가능하도록 설정
    };



    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CustomAuthenticationEntryPoint authenticationEntryPoint;
    private final CustomAccessDeniedHandler accessDeniedHandler;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter,
            CustomAuthenticationEntryPoint authenticationEntryPoint,
            CustomAccessDeniedHandler accessDeniedHandler
    ) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.authenticationEntryPoint = authenticationEntryPoint;
        this.accessDeniedHandler = accessDeniedHandler;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception { // 지금은 anyRequest().permitAll() -> anyRequest().authenticated()로 변경 예정
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(exception -> exception
                        .authenticationEntryPoint(authenticationEntryPoint)
                        .accessDeniedHandler(accessDeniedHandler)
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(PUBLIC_URLS).permitAll()
                        .anyRequest().permitAll()
                )
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
/*
비밀번호 로그인 쓰면 PasswordEncoder 빈 추가
회원 인증 붙이면 UserDetailsService 또는 커스텀 인증 로직 추가
JWT 재발급 정책 있으면 access/refresh 토큰 구조 추가
권한 분리 필요하면 hasRole, hasAuthority 설정 추가
 */
