package com.ssafy.backend.domain.invest.investmenttest.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "investment_option")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvestmentOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id", nullable = false)
    private InvestmentQuestion question;

    private String title;       // 예: "오히려 좋아!"
    private String description; // 예: "저가 매수 기회다"
    private Double score;       // 0.0 ~ 1.0 점수
    private String tone;        // blue, red
    private String icon;        // trend, drop 등
}
