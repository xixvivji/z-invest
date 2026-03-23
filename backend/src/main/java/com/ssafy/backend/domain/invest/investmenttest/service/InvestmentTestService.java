package com.ssafy.backend.domain.invest.investmenttest.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.invest.investmenttest.dto.InvestmentTestRequest;
import com.ssafy.backend.domain.invest.investmenttest.dto.InvestmentTestResponse;
import com.ssafy.backend.domain.invest.investmenttest.dto.QuestionDto;
import com.ssafy.backend.domain.invest.investmenttest.entity.InvestmentPropensity;
import com.ssafy.backend.domain.invest.investmenttest.repository.InvestmentPropensityRepository;
import com.ssafy.backend.domain.invest.investmenttest.repository.InvestmentQuestionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InvestmentTestService {

    private final InvestmentPropensityRepository repository;
    private final InvestmentQuestionRepository questionRepository;

    /**
     * 전체 질문 목록 조회
     */
    @Transactional(readOnly = true)
    public List<QuestionDto> getAllQuestions() {
        return questionRepository.findAllByOrderBySequenceAsc().stream()
                .map(QuestionDto::from)
                .collect(Collectors.toList());
    }

    /**
     * 투자 성향 결과 저장/업데이트
     */
    @Transactional
    public InvestmentTestResponse savePropensity(AppUser appUser, InvestmentTestRequest request) {
        InvestmentPropensity propensity = repository.findByAppUser(appUser)
                .orElse(InvestmentPropensity.builder().appUser(appUser).build());

        propensity.setRiskPreference(request.getRiskPreference());
        propensity.setLongTermInvestment(request.getLongTermInvestment());
        propensity.setTechAffinity(request.getTechAffinity());
        propensity.setDividendPreference(request.getDividendPreference());
        propensity.setMarketSensitivity(request.getMarketSensitivity());
        propensity.setSocialContribution(request.getSocialContribution());
        propensity.setPersonaName(request.getPersonaName());
        propensity.setPersonaDescription(request.getPersonaDescription());

        InvestmentPropensity saved = repository.save(propensity);
        return InvestmentTestResponse.from(saved);
    }

    /**
     * 사용자의 투자 성향 정보 조회
     */
    @Transactional(readOnly = true)
    public InvestmentTestResponse getPropensity(AppUser appUser) {
        return repository.findByAppUser(appUser)
                .map(InvestmentTestResponse::from)
                .orElse(null);
    }
}
