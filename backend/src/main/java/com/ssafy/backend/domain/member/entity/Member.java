package com.ssafy.backend.domain.member.entity;

import com.ssafy.backend.domain.auth.entity.AppUser;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * 금융망 회원 엔티티
 *
 * - 금융망 API 호출에 필요한 userKey 보관
 * - appUser: 서비스 로그인 사용자와의 연결 (Lazy Provisioning 시 설정)
 * - financeLinkStatus: PENDING(미연동) / LINKED(연동완료) / FAILED(연동실패)
 */
@Entity
@Table(name = "member")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String userId;

    private String userName;

    private String institutionCode;

    @Column(unique = true)
    private String userKey;

    private String created;

    private String modified;

    /** 서비스 회원과의 연결 (nullable — 기존 레코드 또는 직접 생성 시 null) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "app_user_id")
    private AppUser appUser;

    /**
     * 금융망 연동 상태
     * PENDING: 미연동(기본값), LINKED: 연동 완료, FAILED: 연동 실패
     */
    @Column(name = "finance_link_status")
    @Builder.Default
    private String financeLinkStatus = "PENDING";

    /** 금융망 연동 완료 시각 */
    @Column(name = "finance_linked_at")
    private LocalDateTime financeLinkedAt;
}
