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

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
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
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        try {
            String token = jwtTokenProvider.resolveToken(request.getHeader(HttpHeaders.AUTHORIZATION));
            if (token != null && jwtTokenProvider.validateToken(token)) {
                jwtTokenProvider.setAuthentication(token);
            }
            filterChain.doFilter(request, response);
        } catch (BusinessException exception) {
            SecurityContextHolder.clearContext();
            authenticationFailureHandler.onAuthenticationFailure(response, exception);
        }
    }
}
