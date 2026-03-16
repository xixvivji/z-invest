package com.ssafy.backend.domain.group.entity;

import com.ssafy.backend.domain.group.entity.enums.VoteStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * 모임 투자 제안 투표 엔티티
 * - 멤버 누구나 제안 가능
 * - 전원 찬성 시 APPROVED → 모임 계좌에서 투자 금액 출금
 * - 1표라도 반대 시 즉시 REJECTED
 */
@Entity
@Table(name = "invest_vote")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvestVote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    private Group group;

    /** 제안자 userKey */
    @Column(nullable = false)
    private String proposerUserKey;

    /** 투표 제목 */
    @Column(nullable = false)
    private String title;

    /** 종목 코드 (ex. 005930) */
    @Column(nullable = false)
    private String stockCode;

    /** 종목명 (ex. 삼성전자) */
    @Column(nullable = false)
    private String stockName;

    /** 투자 제안 금액 */
    @Column(nullable = false)
    private Long amount;

    /** 투자 사유 */
    @Column(length = 500)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private VoteStatus status = VoteStatus.IN_PROGRESS;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    private LocalDateTime completedAt;

    @PrePersist
    void prePersist() {
        this.createdAt = LocalDateTime.now();
    }
}
