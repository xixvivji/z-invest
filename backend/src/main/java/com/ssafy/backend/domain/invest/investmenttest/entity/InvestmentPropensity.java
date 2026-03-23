package com.ssafy.backend.domain.invest.investmenttest.entity;

import com.ssafy.backend.domain.auth.entity.AppUser;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * 사용자의 투자 성향 테스트 결과 및 분석 지표 저장
 * (위험선호, 장기투자, 기술친화, 배당선호, 시장민감, 사회공헌)
 */
@Entity
@Table(name = "investment_propensity")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvestmentPropensity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 사용자 정보 (1:1 관계) */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "app_user_id", unique = true, nullable = false)
    private AppUser appUser;

    // --- 6가지 분석 지표 (0.0 ~ 1.0 사이의 값) ---
    
    @Column(name = "risk_preference")
    private Double riskPreference;      // 위험선호

    @Column(name = "long_term_investment")
    private Double longTermInvestment;  // 장기투자

    @Column(name = "tech_affinity")
    private Double techAffinity;        // 기술친화

    @Column(name = "dividend_preference")
    private Double dividendPreference;  // 배당선호

    @Column(name = "market_sensitivity")
    private Double marketSensitivity;   // 시장민감

    @Column(name = "social_contribution")
    private Double socialContribution;  // 사회공헌

    // --- 결과 페르소나 및 메타데이터 ---

    @Column(name = "persona_name")
    private String personaName;         // 결과 페르소나 이름 (예: "냉철한 데이터 분석가")

    @Column(name = "persona_description", columnDefinition = "TEXT")
    private String personaDescription;  // 결과 설명

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
