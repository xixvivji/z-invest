package com.ssafy.backend.global.security.filter;

import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.security.JwtTokenProvider;
import com.ssafy.backend.global.security.handler.JwtAuthenticationFailureHandler;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component // 자동으로 빈으로 등록 다른클래스에서 바로 생성자 주입으로 사용가능
public class JwtAuthenticationFilter extends OncePerRequestFilter { // 요청당 한번만 실행
    private final JwtTokenProvider jwtTokenProvider;
    private final JwtAuthenticationFailureHandler authenticationFailureHandler;

    public JwtAuthenticationFilter(
            JwtTokenProvider jwtTokenProvider,
            JwtAuthenticationFailureHandler authenticationFailureHandler
    ) {
        this.jwtTokenProvider = jwtTokenProvider;
        this.authenticationFailureHandler = authenticationFailureHandler;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request, // 들어온 http요청
            HttpServletResponse response, // 나갈 hppt 응답
            FilterChain filterChain // 다음 필터/컨트롤러로 넘기는 체인
    ) throws ServletException, IOException {
        try {
            String token =
                    jwtTokenProvider.resolveToken(request.getHeader(
                            HttpHeaders.AUTHORIZATION)); // authorization 헤더 읽어서 bearer토큰 문자열만 추출하고
            if (token != null && jwtTokenProvider.validateToken(token)) {
                jwtTokenProvider.setAuthentication(
                        token); // 토큰 존재, 유효성 검사 통과하면 다음으로 인증객체에 저장  이거해야 인증사용자로
            }
            filterChain.doFilter(request, response); // 다음 필터나 컨트롤러로 보냄 없으면 요청 중간에 멈춤
        } catch (BusinessException exception) {
            SecurityContextHolder.clearContext(); // 들어간 인증정보있으면 제거
            authenticationFailureHandler.onAuthenticationFailure(response, exception);
        }
    }
}
