package com.ssafy.backend.domain.account.controller;

import com.ssafy.backend.domain.account.dto.TransferExecuteRequest;
import com.ssafy.backend.domain.account.dto.TransferExecutionResponse;
import com.ssafy.backend.domain.account.dto.TransferRecipientVerificationRequest;
import com.ssafy.backend.domain.account.dto.TransferRecipientVerificationResponse;
import com.ssafy.backend.domain.account.dto.TransferSetupResponse;
import com.ssafy.backend.domain.account.service.TransferFacadeService;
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

@Tag(name = "송금", description = "실제 계좌 송금 UI에서 사용하는 송금 API")
@RestController
@RequestMapping("/api/v1/transfers")
@RequiredArgsConstructor
public class TransferController {

    private final TransferFacadeService transferFacadeService;

    @Operation(summary = "송금 초기 데이터 조회", description = "출금 계좌 목록과 최근 수취인 목록을 조회합니다.")
    @GetMapping("/setup")
    public ResponseEntity<ApiResponse<TransferSetupResponse>> getSetup(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(transferFacadeService.getTransferSetup(userId));
    }

    @Operation(summary = "수취인 예금주 조회", description = "계좌번호로 수취인 명의를 검증합니다.")
    @PostMapping("/verify-recipient")
    public ResponseEntity<ApiResponse<TransferRecipientVerificationResponse>> verifyRecipient(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody TransferRecipientVerificationRequest request
    ) {
        return ApiResponses.ok(transferFacadeService.verifyRecipient(userId, request.getAccountNo()));
    }

    @Operation(summary = "송금 실행", description = "출금 계좌에서 송금을 실행합니다.")
    @PostMapping
    public ResponseEntity<ApiResponse<TransferExecutionResponse>> transfer(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody TransferExecuteRequest request
    ) {
        return ApiResponses.ok(transferFacadeService.executeTransfer(userId, request));
    }
}
