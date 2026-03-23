package com.ssafy.backend.domain.invest.investmenttest.dto;

import lombok.*;

/**
 * 투자 성향 테스트 결과 저장 요청 DTO
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvestmentTestRequest {
    
    // 6가지 분석 지표 (0.0 ~ 1.0)
    private Double riskPreference;      // 위험선호
    private Double longTermInvestment;  // 장기투자
    private Double techAffinity;        // 기술친화
    private Double dividendPreference;  // 배당선호
    private Double marketSensitivity;   // 시장민감
    private Double socialContribution;  // 사회공헌

    // 결과 페르소나
    private String personaName;         // 결과 페르소나 이름
    private String personaDescription;  // 결과 설명
}
