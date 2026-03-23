package com.ssafy.backend.domain.invest.investmenttest.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

/**
 * 투자 성향 테스트 질문 엔티티
 */
@Entity
@Table(name = "investment_question")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvestmentQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String axis; // risk, longTerm, tech, dividend, market, social

    @Column(nullable = false, length = 500)
    private String content; // 질문 내용

    private Integer sequence; // 노출 순서

    @OneToMany(mappedBy = "question", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<InvestmentOption> options = new ArrayList<>();
}
