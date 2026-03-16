package com.ssafy.backend.domain.group.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * 해지 투표 개별 기록 엔티티
 * - 멤버 1인 1표
 * - agreed=false 시 투표 즉시 무효 처리
 */
@Entity
@Table(name = "dissolution_vote_record",
        uniqueConstraints = @UniqueConstraint(columnNames = {"vote_id", "user_key"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DissolutionVoteRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vote_id", nullable = false)
    private DissolutionVote vote;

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
