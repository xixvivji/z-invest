package com.ssafy.backend.global.security;

import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.security.properties.AuthProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Collections;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
public class JwtTokenProvider { // jwt 생성/ 검증
    private static final String BEARER_PREFIX = "Bearer ";
    private final AuthProperties authProperties;
    private final SecretKey secretKey;

    public JwtTokenProvider(AuthProperties authProperties) {
        this.authProperties = authProperties;
        this.secretKey = createSecretKey(authProperties.jwtSecret());
    }

    public String createAccessToken(String subject) {
        Instant now = Instant.now();
        Instant expiry = now.plus(authProperties.jwtExpireSeconds(), ChronoUnit.SECONDS);

        return Jwts.builder()
                .subject(subject)
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(secretKey)
                .compact();
    }

    /**
     * Refresh Token 발급 (Access Token 유효기간의 7배)
     */
    public String createRefreshToken(String subject) {
        Instant now = Instant.now();
        Instant expiry = now.plus(authProperties.jwtExpireSeconds() * 7L, ChronoUnit.SECONDS);

        return Jwts.builder()
                .subject(subject)
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(secretKey)
                .compact();
    }

    /**
     * 토큰에서 subject(userId) 추출
     */
    public String getSubject(String token) {
        return parseClaims(token).getSubject();
    }

    public Authentication getAuthentication(String token) {
        Claims claims = parseClaims(token);
        return new UsernamePasswordAuthenticationToken(
                claims.getSubject(),
                token,
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );
    } //토큰 파싱 후 Spring Security용 Authentication 객체 생성.

    public void setAuthentication(String token) {
        SecurityContextHolder.getContext().setAuthentication(getAuthentication(token));
    } //getAuthentication(token)으로 만든 인증 객체를  -> SecurityContextHolder에 넣어 “현재 요청의 로그인 사용자”로 등록.

    public String resolveToken(String authorizationHeader) {
        if (StringUtils.hasText(authorizationHeader) &&
                authorizationHeader.startsWith(BEARER_PREFIX)) {
            return authorizationHeader.substring(BEARER_PREFIX.length());
        }
        return null;
    } // Authorization 헤더에서 Bearer 접두사를 검사하고 맞으면 제거하고 토큰으로 변환 틀리면 null 로

    public boolean validateToken(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (Exception exception) {
            throw BusinessException.of(ErrorCode.INVALID_TOKEN);
        }
    } // parseClaims(token) 시도해서 파싱/검증되면 true 실패하면 예외던짐

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    } //JJWT 파서를 써서 서명 검증 + 만료 검증 포함해 claims 추출.

    private SecretKey createSecretKey(String secret) {
        if (!StringUtils.hasText(secret)) {
            throw new IllegalStateException("auth.jwt-secret must not be empty.");
        }

        byte[] keyBytes;
        try {
            keyBytes = Decoders.BASE64.decode(secret);
        } catch (RuntimeException exception) {
            keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        }
        return Keys.hmacShaKeyFor(keyBytes);
    }
}  //  auth.jwt-secret 값으로 SecretKey 생성 -> 디코딩하고 , 실패하면 plain text bytes사용 하고 , secret 비어있으면 서버 시작 시점에 예외 발생시켜 강제 차단.
