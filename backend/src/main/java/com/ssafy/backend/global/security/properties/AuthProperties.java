package com.ssafy.backend.global.security.properties;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "auth")
public record AuthProperties(
        String jwtSecret,
        long jwtExpireSeconds
) {
}
/*
@ConfigurationProperties(prefix = "auth")
application-prod.properties의 auth.jwt-secret, auth.jwt-expire-seconds를 읽어옴.
record AuthProperties(...)
불변 객체로 설정값 보관.
필드:
jwtSecret: JWT 서명 비밀키
jwtExpireSeconds: 토큰 만료 시간(초)
문자열 하드코딩 대신 설정을 한 곳에서 관리.
주입받는 쪽에서 authProperties.jwtSecret()처럼 안전하게 사용 가능.
오타/타입 불일치 리스크 감소.
 */