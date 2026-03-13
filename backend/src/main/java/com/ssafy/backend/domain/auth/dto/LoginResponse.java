package com.ssafy.backend.domain.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

/** 로그인/토큰 갱신 성공 응답 (프론트로 전달되는 JWT 정보) */
@Getter
@Builder
@AllArgsConstructor
public class LoginResponse {

    private String accessToken;
    private String refreshToken;
    private long expiresIn;

    private Long userId;
    private String email;
    private String name;
}
