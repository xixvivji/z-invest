package com.ssafy.backend.domain.group.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * 투자 제안 투표 개별 기록
 * - 1인 1표, 중복 투표 불가
 * - agreed=false 시 투표 즉시 무효
 */
@Entity
@Table(name = "invest_vote_record",
        uniqueConstraints = @UniqueConstraint(columnNames = {"invest_vote_id", "user_key"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvestVoteRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "invest_vote_id", nullable = false)
    private InvestVote investVote;

    @Column(name = "user_key", nullable = false)
    private String userKey;

    @Column(nullable = false)
    private Boolean agreed;

    @Column(nullable = false)
    private LocalDateTime votedAt;

    @PrePersist
    void prePersist() {
        this.votedAt = LocalDateTime.now();
    }
}
