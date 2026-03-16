package com.ssafy.backend.domain.group.entity;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.group.entity.enums.GroupStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * 모임 엔티티
 * - 리더가 생성, 최대 5개까지 생성 가능
 * - 모임통장(Account)은 리더 명의로 개설
 */
@Entity
@Table(name = "groups")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Group {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String groupName;

    /** 모임통장 (리더 명의 GROUP 계좌) */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id")
    private Account account;

    /** 모임 리더 userKey */
    @Column(nullable = false)
    private String leaderUserKey;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private GroupStatus status = GroupStatus.ACTIVE;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void prePersist() {
        this.createdAt = LocalDateTime.now();
    }
}
