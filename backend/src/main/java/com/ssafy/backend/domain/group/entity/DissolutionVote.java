package com.ssafy.backend.domain.group.entity;

import com.ssafy.backend.domain.group.entity.enums.VoteStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * 모임 해지 투표 엔티티
 * - 리더만 생성 가능
 * - 만장일치 → APPROVED → 잔액 1/N 분배 후 해지
 * - 1표라도 반대 → REJECTED (즉시 무효)
 * - deadline 초과 → REJECTED
 */
@Entity
@Table(name = "dissolution_vote")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DissolutionVote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    private Group group;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private VoteStatus status = VoteStatus.IN_PROGRESS;

    /** 투표 마감 기한 (최대 7일) */
    @Column(nullable = false)
    private LocalDateTime deadline;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    private LocalDateTime completedAt;

    @PrePersist
    void prePersist() {
        this.createdAt = LocalDateTime.now();
    }
}
