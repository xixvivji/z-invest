package com.ssafy.backend.domain.shortform.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "shortform_view",
        indexes = @Index(name = "idx_view_shortform_user", columnList = "shortform_id, user_id, viewed_at")
)
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShortformView {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "shortform_id", nullable = false, length = 36)
    private String shortformId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "viewed_at")
    private LocalDateTime viewedAt;

    @PrePersist
    void prePersist() {
        viewedAt = LocalDateTime.now();
    }
}
