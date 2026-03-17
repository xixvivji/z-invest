package com.ssafy.backend.domain.shortform.entity;

import com.ssafy.backend.domain.shortform.entity.enums.ShortformStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "shortform")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Shortform {

    @Id
    @Column(name = "id", length = 36)
    private String id; // UUID

    @Column(name = "uploader_id", nullable = false)
    private Long uploaderId; // AppUser.id

    @Column(name = "video_key", nullable = false, length = 500)
    private String videoKey; // S3 key: shortforms/raw/video/{uploadId}.mp4

    @Column(name = "thumbnail_key", nullable = false, length = 500)
    private String thumbnailKey; // S3 key: shortforms/raw/thumbnail/{uploadId}.jpg|png

    @Column(length = 100)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String aiSummary;

    @Column(name = "duration_seconds")
    private Integer durationSeconds;

    @Builder.Default
    @Column(name = "official", nullable = false)
    private boolean official = false;

    @Builder.Default
    @Column(name = "like_count", nullable = false)
    private long likeCount = 0L;

    @Builder.Default
    @Column(name = "view_count", nullable = false)
    private long viewCount = 0L;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ShortformStatus status = ShortformStatus.PENDING;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    void prePersist() {
        createdAt = LocalDateTime.now();
    }
}
