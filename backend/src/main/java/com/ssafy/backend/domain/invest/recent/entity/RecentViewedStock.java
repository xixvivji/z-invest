package com.ssafy.backend.domain.invest.recent.entity;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.stock.entity.Stock;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "recent_viewed_stock",
        uniqueConstraints = @UniqueConstraint(name = "uk_recent_viewed_user_stock", columnNames = {"app_user_id", "stock_id"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecentViewedStock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "app_user_id", nullable = false)
    private AppUser appUser;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "stock_id", nullable = false)
    private Stock stock;

    private LocalDateTime lastViewedAt;

    @Builder.Default
    private long viewCount = 0L;

    @PrePersist
    void prePersist() {
        if (lastViewedAt == null) {
            lastViewedAt = LocalDateTime.now();
        }
        if (viewCount == 0L) {
            viewCount = 1L;
        }
    }

    @PreUpdate
    void preUpdate() {
        if (lastViewedAt == null) {
            lastViewedAt = LocalDateTime.now();
        }
    }
}
