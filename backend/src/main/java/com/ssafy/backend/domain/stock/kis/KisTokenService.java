package com.ssafy.backend.domain.stock.kis;

import com.fasterxml.jackson.databind.JsonNode;
import com.ssafy.backend.global.config.KisProperties;
import com.ssafy.backend.global.exception.BadRequestException;
import com.ssafy.backend.global.exception.ServiceUnavailableException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

@Service
@RequiredArgsConstructor
public class KisTokenService {
    private static final String TOKEN_PATH = "/oauth2/tokenP";

    private final KisProperties kisProperties;
    private final RestTemplate restTemplate;

    private String cachedAccessToken;
    private Instant accessTokenExpiresAt;

    public synchronized String getAccessToken() {
        if (StringUtils.hasText(cachedAccessToken) && accessTokenExpiresAt != null
                && Instant.now().isBefore(accessTokenExpiresAt.minus(1, ChronoUnit.MINUTES))) {
            return cachedAccessToken;
        }

        validateCredentials();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, String> body = Map.of(
                "grant_type", "client_credentials",
                "appkey", kisProperties.getAppKey(),
                "appsecret", kisProperties.getAppSecret()
        );

        HttpEntity<Map<String, String>> request = new HttpEntity<>(body, headers);
        ResponseEntity<JsonNode> response;
        try {
            response = restTemplate.postForEntity(
                    kisProperties.getBaseUrl() + TOKEN_PATH,
                    request,
                    JsonNode.class
            );
        } catch (RestClientException exception) {
            throw new ServiceUnavailableException("Failed to request KIS access token.");
        }

        JsonNode responseBody = response.getBody();
        if (responseBody == null || !responseBody.hasNonNull("access_token")) {
            throw new ServiceUnavailableException("Failed to issue KIS access token.");
        }

        cachedAccessToken = responseBody.path("access_token").asText();
        long expiresIn = responseBody.path("expires_in").asLong(3600L);
        accessTokenExpiresAt = Instant.now().plusSeconds(expiresIn);
        return cachedAccessToken;
    }

    private void validateCredentials() {
        if (!StringUtils.hasText(kisProperties.getBaseUrl())
                || !StringUtils.hasText(kisProperties.getAppKey())
                || !StringUtils.hasText(kisProperties.getAppSecret())) {
            throw new BadRequestException("KIS credentials are not configured.");
        }
    }
}
