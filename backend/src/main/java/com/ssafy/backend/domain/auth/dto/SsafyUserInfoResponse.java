package com.ssafy.backend.domain.auth.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;

/** SSAFY OAuth 사용자 정보 조회 응답 */
@Getter
@NoArgsConstructor
public class SsafyUserInfoResponse {

    /** SSAFY 고정 사용자 ID (primary 식별자로 사용) */
    private String userId;

    private String email;

    private String name;
}
