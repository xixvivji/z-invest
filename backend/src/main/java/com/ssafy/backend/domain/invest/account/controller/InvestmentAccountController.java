package com.ssafy.backend.domain.invest.account.controller;

import com.ssafy.backend.domain.invest.account.dto.InvestmentAccountResponse;
import com.ssafy.backend.domain.invest.account.dto.InvestmentAccountCashRequest;
import com.ssafy.backend.domain.invest.account.dto.MyAccountsOverviewResponse;
import com.ssafy.backend.domain.invest.account.service.InvestmentAccountCashService;
import com.ssafy.backend.domain.invest.account.service.InvestmentAccountQueryService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "투자계좌", description = "내 입출금계좌와 주식계좌(투자계좌) 조회 API입니다.")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class InvestmentAccountController {

    private final InvestmentAccountQueryService investmentAccountQueryService;
    private final InvestmentAccountCashService investmentAccountCashService;

    @Operation(summary = "내 계좌 통합 조회", description = "내 입출금계좌 목록과 연결된 주식계좌 정보를 함께 조회합니다.")
    @GetMapping("/me/accounts")
    public ResponseEntity<ApiResponse<MyAccountsOverviewResponse>> getMyAccounts(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(investmentAccountQueryService.getMyAccountsOverview(userId));
    }

    @Operation(summary = "내 주식계좌 조회", description = "내 기본 주식계좌(투자계좌) 정보를 조회합니다.")
    @GetMapping("/me/invest/account")
    public ResponseEntity<ApiResponse<InvestmentAccountResponse>> getInvestmentAccount(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(investmentAccountQueryService.getInvestmentAccount(userId));
    }

    @Operation(summary = "투자계좌 예수금 충전", description = "연결된 입출금계좌에서 투자계좌 예수금으로 금액을 이동합니다.")
    @PostMapping("/me/invest/account/deposit")
    public ResponseEntity<ApiResponse<InvestmentAccountResponse>> depositInvestmentCash(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody InvestmentAccountCashRequest request
    ) {
        return ApiResponses.ok(InvestmentAccountResponse.from(
                investmentAccountCashService.deposit(userId, request.getAmount(), request.getAccountPin())
        ));
    }

    @Operation(summary = "투자계좌 예수금 환급", description = "투자계좌 예수금을 연결된 입출금계좌로 환급합니다.")
    @PostMapping("/me/invest/account/withdraw")
    public ResponseEntity<ApiResponse<InvestmentAccountResponse>> withdrawInvestmentCash(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody InvestmentAccountCashRequest request
    ) {
        return ApiResponses.ok(InvestmentAccountResponse.from(
                investmentAccountCashService.withdraw(userId, request.getAmount(), request.getAccountPin())
        ));
    }
}
