package com.ssafy.backend.domain.auth.service;

import com.ssafy.backend.domain.auth.dto.LoginResponse;
import com.ssafy.backend.domain.auth.dto.SsafyTokenResponse;
import com.ssafy.backend.domain.auth.dto.SsafyUserInfoResponse;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.global.exception.NotFoundException;
import com.ssafy.backend.global.security.JwtTokenProvider;
import com.ssafy.backend.global.security.properties.AuthProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 서비스 로그인 오케스트레이션
 *
 * SSAFY OAuth 콜백 처리 흐름:
 * 1. 인가 코드 → SSAFY 토큰 교환
 * 2. Access Token → SSAFY 사용자 정보 조회
 * 3. providerUserId 기준으로 AppUser 생성/조회 (Auto Sign-up)
 * 4. 내부 JWT 발급
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final SsafyOAuthService ssafyOAuthService;
    private final AppUserRepository appUserRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthProperties authProperties;

    /**
     * SSAFY OAuth 콜백 처리 → 내부 JWT 반환
     *
     * @param code SSAFY 인가 코드
     * @return 내부 JWT (accessToken, refreshToken)
     */
    @Transactional
    public LoginResponse processOAuthCallback(String code) {
        // 1. 인가 코드 → SSAFY access token
        SsafyTokenResponse ssafyToken = ssafyOAuthService.exchangeCodeForToken(code);

        // 2. SSAFY access token → 사용자 정보
        SsafyUserInfoResponse userInfo = ssafyOAuthService.getUserInfo(ssafyToken.getAccessToken());
        log.info("SSAFY OAuth 로그인: userId={}, email={}", userInfo.getUserId(), userInfo.getEmail());

        // 3. providerUserId 기준으로 AppUser 찾거나 새로 생성 (Auto Sign-up)
        AppUser appUser = appUserRepository.findByProviderUserId(userInfo.getUserId())
                .map(existing -> syncUserInfo(existing, userInfo))
                .orElseGet(() -> createAppUser(userInfo));

        // 4. 내부 JWT 발급
        String subject = appUser.getId().toString();
        String accessToken  = jwtTokenProvider.createAccessToken(subject);
        String refreshToken = jwtTokenProvider.createRefreshToken(subject);

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(authProperties.jwtExpireSeconds() * 1000L)
                .userId(appUser.getId())
                .email(appUser.getEmail())
                .name(appUser.getName())
                .build();
    }

    /**
     * Refresh Token으로 Access Token 재발급
     *
     * @param refreshToken 기존 Refresh Token
     * @return 새 JWT
     */
    @Transactional(readOnly = true)
    public LoginResponse refresh(String refreshToken) {
        jwtTokenProvider.validateToken(refreshToken);

        String subject = jwtTokenProvider.getSubject(refreshToken);
        Long userId = Long.valueOf(subject);

        AppUser appUser = appUserRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("존재하지 않는 사용자입니다."));

        String newAccessToken  = jwtTokenProvider.createAccessToken(subject);
        String newRefreshToken = jwtTokenProvider.createRefreshToken(subject);

        return LoginResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken)
                .expiresIn(authProperties.jwtExpireSeconds() * 1000L)
                .userId(appUser.getId())
                .email(appUser.getEmail())
                .name(appUser.getName())
                .build();
    }

    // ── 내부 유틸 ──────────────────────────────────────────────────────────

    private AppUser createAppUser(SsafyUserInfoResponse userInfo) {
        AppUser user = AppUser.builder()
                .providerUserId(userInfo.getUserId())
                .email(userInfo.getEmail())
                .name(userInfo.getName())
                .provider("SSAFY")
                .build();
        AppUser saved = appUserRepository.save(user);
        log.info("신규 AppUser 생성: id={}, email={}", saved.getId(), saved.getEmail());
        return saved;
    }

    /** 이름/이메일이 변경된 경우 업데이트 */
    private AppUser syncUserInfo(AppUser existing, SsafyUserInfoResponse userInfo) {
        boolean changed = false;
        if (!existing.getEmail().equals(userInfo.getEmail())) {
            existing.setEmail(userInfo.getEmail());
            changed = true;
        }
        if (!existing.getName().equals(userInfo.getName())) {
            existing.setName(userInfo.getName());
            changed = true;
        }
        if (changed) {
            log.info("AppUser 정보 업데이트: id={}", existing.getId());
            return appUserRepository.save(existing);
        }
        return existing;
    }
}
