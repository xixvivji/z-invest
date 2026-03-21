package com.ssafy.backend.domain.auth.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * 서비스 사용자 엔티티 (SSAFY OAuth 로그인 기반)
 *
 * - SSAFY OAuth 로그인 성공 시 생성/조회
 * - providerUserId = SSAFY OAuth에서 발급된 고정 사용자 ID (변경 불가)
 */
@Entity
@Table(name = "app_user")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * SSAFY OAuth userId (가장 안정적인 식별자 — 이메일보다 변경 가능성 낮음)
     */
    @Column(name = "provider_user_id", unique = true, nullable = false)
    private String providerUserId;

    /** SSAFY OAuth에서 받은 이메일 */
    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String name;

    /** 인증 제공자 (현재는 SSAFY만 지원) */
    @Column(nullable = false)
    @Builder.Default
    private String provider = "SSAFY";

    /** 프로필 이미지 S3 키 (null이면 기본 이미지) */
    @Column(name = "profile_image_key")
    private String profileImageKey;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    void prePersist() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
