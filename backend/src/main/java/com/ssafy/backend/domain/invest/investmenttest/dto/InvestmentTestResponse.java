package com.ssafy.backend.domain.invest.investmenttest.dto;

import com.ssafy.backend.domain.invest.investmenttest.entity.InvestmentPropensity;
import lombok.*;

import java.time.LocalDateTime;

/**
 * 투자 성향 테스트 결과 응답 DTO
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvestmentTestResponse {
    
    private Long id;
    private Double riskPreference;      // 위험선호
    private Double longTermInvestment;  // 장기투자
    private Double techAffinity;        // 기술친화
    private Double dividendPreference;  // 배당선호
    private Double marketSensitivity;   // 시장민감
    private Double socialContribution;  // 사회공헌

    private String personaName;         // 결과 페르소나 이름
    private String personaDescription;  // 결과 설명
    private LocalDateTime updatedAt;

    public static InvestmentTestResponse from(InvestmentPropensity propensity) {
        if (propensity == null) return null;
        
        return InvestmentTestResponse.builder()
                .id(propensity.getId())
                .riskPreference(propensity.getRiskPreference())
                .longTermInvestment(propensity.getLongTermInvestment())
                .techAffinity(propensity.getTechAffinity())
                .dividendPreference(propensity.getDividendPreference())
                .marketSensitivity(propensity.getMarketSensitivity())
                .socialContribution(propensity.getSocialContribution())
                .personaName(propensity.getPersonaName())
                .personaDescription(propensity.getPersonaDescription())
                .updatedAt(propensity.getUpdatedAt())
                .build();
    }
}
