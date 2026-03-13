package com.ssafy.backend.global.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * SSAFY OAuth2 설정 (서비스 사용자 인증용)
 * client_id, client_secret 은 반드시 환경변수로 주입할 것 — 프론트 노출 금지
 */
@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "ssafy.oauth")
public class SsafyOAuthProperties {

    /** SSAFY 어플리케이션 Client ID */
    private String clientId;

    /** SSAFY 어플리케이션 Client Secret (서버에서만 사용) */
    private String clientSecret;

    /** 인가 코드를 수신할 백엔드 콜백 URI (SSAFY에 사전 등록 필요) */
    private String redirectUri;

    /** SSAFY 인가 코드 요청 URL */
    private String authorizationUri;

    /** SSAFY 토큰 발급/갱신 URL */
    private String tokenUri;

    /** SSAFY 사용자 정보 조회 URL */
    private String userInfoUri;

    /** 로그인 완료 후 프론트로 리다이렉트할 기본 URL */
    private String frontendRedirectUri;
}
