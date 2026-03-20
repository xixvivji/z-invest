package com.ssafy.backend.domain.shortform.entity;

import com.ssafy.backend.domain.shortform.entity.enums.SttStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "shortform_stt_result")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShortformSttResult {

    @Id
    @Column(name = "shortform_id", length = 36)
    private String shortformId;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SttStatus status = SttStatus.PENDING;

    @Column(columnDefinition = "TEXT")
    private String transcript;

    @Column(name = "summary_1", columnDefinition = "TEXT")
    private String summary1;

    @Column(name = "summary_2", columnDefinition = "TEXT")
    private String summary2;

    @Column(name = "summary_3", columnDefinition = "TEXT")
    private String summary3;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    void prePersist() {
        createdAt = updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
