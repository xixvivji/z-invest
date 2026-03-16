package com.ssafy.backend.domain.invest.stockaccount.entity;

import com.ssafy.backend.domain.auth.entity.AppUser;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "stock_account")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_app_user_id", nullable = false)
    private AppUser ownerAppUser;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StockAccountType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StockAccountStatus status;

    @Column(nullable = false, unique = true)
    private String accountNumber;

    @Column(nullable = false)
    private String nickname;

    private String linkedCashAccountNo;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    void prePersist() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
