package com.ssafy.backend.domain.member.client;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.backend.global.config.SsafyApiProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

/**
 * SSAFY 사용자 로그인 API 클라이언트
 * - 사용자 계정 생성: POST /ssafy/api/v1/member
 * - 사용자 계정 조회: POST /ssafy/api/v1/member/search
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class SsafyMemberClient {

    private final RestTemplate restTemplate;
    private final SsafyApiProperties props;
    private final ObjectMapper objectMapper;

    private static final String MEMBER_PATH = "/ssafy/api/v1/member";
    private static final String SEARCH_PATH  = "/ssafy/api/v1/member/search";

    /**
     * 사용자 계정 생성
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> createMember(String userId) {
        Map<String, Object> request = Map.of(
                "apiKey", props.getApiKey(),
                "userId", userId
        );
        return post(MEMBER_PATH, request);
    }

    /**
     * 사용자 계정 조회
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> searchMember(String userId) {
        Map<String, Object> request = Map.of(
                "userId", userId,
                "apiKey", props.getApiKey()
        );
        return post(SEARCH_PATH, request);
    }

    public String extractUserKey(Map<String, Object> response) {
        if (response == null) return null;
        Object userKey = response.get("userKey");
        return userKey != null ? userKey.toString() : null;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> post(String path, Map<String, Object> body) {
        String url = props.getBaseUrl() + path;
        log.debug("POST {} body={}", url, body);
        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, body, Map.class);
            log.debug("Response: {}", response.getBody());
            return response.getBody();
        } catch (HttpClientErrorException e) {
            log.warn("HTTP {} from {}: {}", e.getStatusCode(), url, e.getResponseBodyAsString());
            return parseErrorBody(e.getResponseBodyAsString());
        } catch (Exception e) {
            log.error("Request failed: {}", e.getMessage(), e);
            throw new RuntimeException("SSAFY API 호출 실패: " + e.getMessage(), e);
        }
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> parseErrorBody(String body) {
        try {
            return objectMapper.readValue(body, Map.class);
        } catch (Exception e) {
            return Map.of("responseCode", "UNKNOWN", "responseMessage", body);
        }
    }
}
