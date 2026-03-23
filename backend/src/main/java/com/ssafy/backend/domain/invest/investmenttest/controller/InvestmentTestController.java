package com.ssafy.backend.domain.invest.investmenttest.controller;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.invest.investmenttest.dto.InvestmentTestRequest;
import com.ssafy.backend.domain.invest.investmenttest.dto.InvestmentTestResponse;
import com.ssafy.backend.domain.invest.investmenttest.dto.QuestionDto;
import com.ssafy.backend.domain.invest.investmenttest.service.InvestmentTestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/investment-test")
@RequiredArgsConstructor
public class InvestmentTestController {

    private final InvestmentTestService service;
    private final AppUserRepository appUserRepository;

    /**
     * 전체 질문 목록 조회
     */
    @GetMapping("/questions")
    public ResponseEntity<List<QuestionDto>> getQuestions() {
        return ResponseEntity.ok(service.getAllQuestions());
    }

    /**
     * 사용자의 투자 성향 테스트 결과 저장 및 업데이트
     */
    @PostMapping("/result")
    public ResponseEntity<InvestmentTestResponse> saveResult(
            @AuthenticationPrincipal String userId,
            @RequestBody InvestmentTestRequest request) {

        if (userId == null || userId.isBlank()) {
            return ResponseEntity.status(401).build();
        }
        AppUser appUser = appUserRepository.findById(Long.parseLong(userId))
                .orElseThrow(() -> new RuntimeException("유저 없음"));

        InvestmentTestResponse response = service.savePropensity(appUser, request);
        return ResponseEntity.ok(response);
    }

    /**
     * 사용자의 최신 투자 성향 조회
     */
    @GetMapping("/me")
    public ResponseEntity<InvestmentTestResponse> getMyPropensity(
            @AuthenticationPrincipal String userId) {

        if (userId == null || userId.isBlank()) {
            return ResponseEntity.status(401).build();
        }

        AppUser appUser = appUserRepository.findById(Long.parseLong(userId))
                .orElseThrow(() -> new RuntimeException("유저 없음"));

        InvestmentTestResponse response = service.getPropensity(appUser);
        if (response == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(response);
    }
}
