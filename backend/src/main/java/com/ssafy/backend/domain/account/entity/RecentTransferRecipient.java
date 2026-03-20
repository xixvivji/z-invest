package com.ssafy.backend.domain.account.entity;

import com.ssafy.backend.domain.auth.entity.AppUser;
import jakarta.persistence.Column;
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
        name = "recent_transfer_recipient",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_recent_transfer_recipient_user_account",
                columnNames = {"app_user_id", "recipient_account_no"}
        )
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecentTransferRecipient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "app_user_id", nullable = false)
    private AppUser appUser;

    @Column(name = "recipient_account_no", nullable = false)
    private String recipientAccountNo;

    @Column(name = "recipient_name")
    private String recipientName;

    @Column(name = "bank_name")
    private String bankName;

    @Column(name = "last_transferred_at", nullable = false)
    private LocalDateTime lastTransferredAt;

    @Builder.Default
    @Column(name = "transfer_count", nullable = false)
    private long transferCount = 0L;

    @PrePersist
    void prePersist() {
        if (lastTransferredAt == null) {
            lastTransferredAt = LocalDateTime.now();
        }
        if (transferCount == 0L) {
            transferCount = 1L;
        }
    }

    @PreUpdate
    void preUpdate() {
        if (lastTransferredAt == null) {
            lastTransferredAt = LocalDateTime.now();
        }
    }
}
