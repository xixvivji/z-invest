package com.ssafy.backend.domain.auth.service;

import com.ssafy.backend.domain.auth.dto.SsafyTokenResponse;
import com.ssafy.backend.domain.auth.dto.SsafyUserInfoResponse;
import com.ssafy.backend.global.config.SsafyOAuthProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

/**
 * SSAFY OAuth2 연동 서비스
 *
 * - 인가 코드 요청 URL 생성
 * - 인가 코드 → 토큰 교환 (서버에서만 처리 — client_secret 노출 방지)
 * - Access Token → 사용자 정보 조회
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SsafyOAuthService {

    private final SsafyOAuthProperties props;
    private final RestTemplate restTemplate;

    /** 사용자를 SSAFY 로그인 화면으로 보낼 인가 코드 요청 URL 반환 */
    public String buildAuthorizationUrl() {
        return UriComponentsBuilder.fromUriString(props.getAuthorizationUri())
                .queryParam("client_id", props.getClientId())
                .queryParam("redirect_uri", props.getRedirectUri())
                .queryParam("response_type", "code")
                .toUriString();
    }

    /**
     * 인가 코드 → Access Token 교환
     * POST application/x-www-form-urlencoded
     */
    public SsafyTokenResponse exchangeCodeForToken(String code) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
        body.add("grant_type", "authorization_code");
        body.add("client_id", props.getClientId());
        body.add("client_secret", props.getClientSecret());
        body.add("redirect_uri", props.getRedirectUri());
        body.add("code", code);

        HttpEntity<MultiValueMap<String, String>> request = new HttpEntity<>(body, headers);

        log.debug("SSAFY 토큰 교환 요청: code={}", code);
        ResponseEntity<SsafyTokenResponse> response = restTemplate.postForEntity(
                props.getTokenUri(), request, SsafyTokenResponse.class);

        if (response.getBody() == null || response.getBody().getAccessToken() == null) {
            throw new RuntimeException("SSAFY 토큰 교환 실패: 응답 없음");
        }
        return response.getBody();
    }

    /**
     * Access Token → SSAFY 사용자 정보 조회
     * GET, Authorization: Bearer {accessToken}
     */
    public SsafyUserInfoResponse getUserInfo(String accessToken) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        HttpEntity<Void> request = new HttpEntity<>(headers);

        log.debug("SSAFY 사용자 정보 조회");
        ResponseEntity<SsafyUserInfoResponse> response = restTemplate.exchange(
                props.getUserInfoUri(), HttpMethod.GET, request, SsafyUserInfoResponse.class);

        if (response.getBody() == null || response.getBody().getUserId() == null) {
            throw new RuntimeException("SSAFY 사용자 정보 조회 실패: 응답 없음");
        }
        return response.getBody();
    }
}
