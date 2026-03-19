package com.ssafy.backend.domain.account.entity;

import com.ssafy.backend.domain.account.entity.enums.AccountType;
import jakarta.persistence.*;
import lombok.*;

/**
 * SSAFY 수시입출금 계좌 로컬 저장 엔티티
 * - PERSONAL: 1인 1개 제한
 * - GROUP: 리더 명의, 모임당 1개 (리더 기준 최대 5개)
 */
@Entity
@Table(name = "account")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String accountNo;

    private String accountTypeUniqueNo;

    private String bankCode;

    private String accountName;

    /** 계좌 소유자 userKey (모임통장은 리더 userKey) */
    private String userKey;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AccountType accountType;   // PERSONAL / GROUP

    private String currency;

    @Column(name = "account_pin_hash")
    private String accountPinHash;

    @Column(name = "created_at")
    private String createdAt;
}
