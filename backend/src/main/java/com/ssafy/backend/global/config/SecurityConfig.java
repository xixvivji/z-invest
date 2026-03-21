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
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration // 기본적으로 싱글톤 패턴으로
@EnableConfigurationProperties({AuthProperties.class, CorsProperties.class})
public class SecurityConfig {
    private static final String[] PUBLIC_URLS = { // 인증없이도 접속가능한 url주소
            "/actuator/health",
            "/actuator/info",
            "/api/v1/auth/**",
            "/ws/**",
            "/swagger-ui/**",
            "/v3/api-docs/**"
    };
    /*

    메모리 절약
    객체를 한 번만 만들어 재사용.
    일관성
    공통 설정/상태를 한 곳에서 관리.
    성능
    매번 생성 비용이 없음.
    관리 편함
    전역적으로 쓰는 인프라 객체(DB 커넥션 풀 설정, 설정 객체)에 적합.
     */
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
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable) //  Cross-Site Request Forgery / jwt 기반 api서버라서 끔 쿠키나/세션이면 켜야함
                .cors(Customizer.withDefaults()) // corsconfig에 등록된 설정 사용
                .formLogin(AbstractHttpConfigurer::disable) // 세션로그인 브라우저 팝업인증 사용x
                .httpBasic(
                        AbstractHttpConfigurer::disable) // HTTP Basic = 요청 헤더에 Authorization: Basic base64(id:pw) 방식인데 안끄면 열릴스도있어서
                .sessionManagement(
                        session -> session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS)) // 서버세션안쓰고 요청시에 토큰
                .exceptionHandling(exception -> exception
                        .authenticationEntryPoint(authenticationEntryPoint) // 401
                        .accessDeniedHandler(accessDeniedHandler) //403
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(PUBLIC_URLS).permitAll()
                        .anyRequest().permitAll() // API 테스트 때만 일단 열어둠 추후 인증 필수로 변경 필요
                )
                .addFilterBefore(jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class); // 기본인증 필터전에 jwt 필터먼저검증하고 그다음에 SecurityContext에 사용자 정보 넣는 역할

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
