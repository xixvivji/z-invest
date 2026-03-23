package com.ssafy.backend.domain.account.controller;

import com.ssafy.backend.domain.account.dto.AccountRequest;
import com.ssafy.backend.domain.account.dto.CloseAccountRequest;
import com.ssafy.backend.domain.account.dto.CreateDemandDepositAccountRequest;
import com.ssafy.backend.domain.account.dto.CreateDemandDepositProductRequest;
import com.ssafy.backend.domain.account.dto.TransactionHistoryDetailRequest;
import com.ssafy.backend.domain.account.dto.TransactionHistoryRequest;
import com.ssafy.backend.domain.account.dto.TransactionRequest;
import com.ssafy.backend.domain.account.dto.TransferRequest;
import com.ssafy.backend.domain.account.dto.UpdateAccountNicknameRequest;
import com.ssafy.backend.domain.account.dto.UpdateAccountPinRequest;
import com.ssafy.backend.domain.account.dto.UpdateTransferLimitRequest;
import com.ssafy.backend.domain.account.dto.UserKeyRequest;
import com.ssafy.backend.domain.account.dto.VerifyAccountPinRequest;
import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.service.DemandDepositService;
import com.ssafy.backend.global.config.SsafyApiProperties;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "입출금계좌", description = "SSAFY 수시입출금 계좌 생성, 조회, 이체, 거래내역, 화면용 계좌 정보를 제공하는 API입니다.")
@RestController
@RequestMapping("/api/demand-deposit")
@RequiredArgsConstructor
public class DemandDepositController {

    private final DemandDepositService service;
    private final SsafyApiProperties props;

    @Operation(summary = "입출금 상품 생성", description = "수시입출금 상품을 생성합니다.")
    @PostMapping("/product")
    public Map<String, Object> createProduct(@Valid @RequestBody CreateDemandDepositProductRequest req) {
        return service.createProduct(req.getBankCode(), req.getAccountName(), req.getAccountDescription());
    }

    @Operation(summary = "입출금 상품 목록 조회", description = "등록된 수시입출금 상품 목록을 조회합니다.")
    @GetMapping("/product")
    public Map<String, Object> listProducts() {
        return service.listProducts();
    }

    @Operation(summary = "입출금 계좌 생성", description = "개인 입출금 계좌를 생성하고 우리 서비스용 계좌 비밀번호를 함께 저장합니다.")
    @PostMapping("/account")
    public Map<String, Object> createAccount(@Valid @RequestBody CreateDemandDepositAccountRequest req) {
        String typeNo = req.getAccountTypeUniqueNo() == null || req.getAccountTypeUniqueNo().isBlank()
                ? props.getAccountTypeUniqueNo()
                : req.getAccountTypeUniqueNo();
        return service.createAccount(req.getUserKey(), typeNo, req.getAccountPin(), req.getAccountName());
    }

    @Operation(summary = "금융망 계좌 목록 조회", description = "금융망 기준 계좌 목록을 조회합니다.")
    @PostMapping("/account/list")
    public Map<String, Object> listAccounts(@Valid @RequestBody UserKeyRequest req) {
        return service.listAccounts(req.getUserKey());
    }

    @Operation(summary = "로컬 계좌 목록 조회", description = "로컬 DB에 저장된 계좌 목록을 조회합니다.")
    @GetMapping("/account/local")
    public List<Account> listLocalAccounts(@RequestParam String userKey) {
        return service.listLocalAccounts(userKey);
    }

    @Operation(summary = "계좌 요약 목록 조회", description = "화면용 계좌 요약 목록을 조회합니다.")
    @GetMapping("/ui/accounts")
    public Object getAccountSummaries(@RequestParam String userKey) {
        return service.getAccountSummaries(userKey);
    }

    @Operation(summary = "이체 화면 초기 데이터 조회", description = "이체 화면 진입 시 필요한 초기 데이터를 조회합니다.")
    @GetMapping("/ui/transfer-setup")
    public Object getTransferSetup(@RequestParam String userKey) {
        return service.getTransferSetup(userKey);
    }

    @Operation(summary = "계좌 관리 상세 조회", description = "계좌 관리 화면용 상세 정보를 조회합니다.")
    @GetMapping("/ui/accounts/{accountNo}")
    public Object getAccountManagement(@RequestParam String userKey, @PathVariable String accountNo) {
        return service.getAccountManagement(userKey, accountNo);
    }

    @Operation(summary = "이체 한도 조회", description = "선택한 계좌의 현재 1회/1일 이체 한도를 조회합니다.")
    @GetMapping("/ui/accounts/{accountNo}/transfer-limit")
    public Object getTransferLimit(@RequestParam String userKey, @PathVariable String accountNo) {
        return service.getTransferLimit(userKey, accountNo);
    }

    @Operation(summary = "계좌 별칭 변경", description = "로컬 DB에 저장된 계좌 별칭을 변경합니다.")
    @PatchMapping("/ui/accounts/{accountNo}/nickname")
    public Object updateAccountNickname(
            @PathVariable String accountNo,
            @Valid @RequestBody UpdateAccountNicknameRequest req
    ) {
        return service.updateAccountNickname(req.getUserKey(), accountNo, req.getAccountName());
    }

    @Operation(summary = "계좌 비밀번호 검증", description = "우리 서비스용 4자리 계좌 비밀번호를 검증합니다.")
    @PostMapping("/ui/accounts/{accountNo}/pin/verify")
    public Map<String, Object> verifyAccountPin(
            @PathVariable String accountNo,
            @Valid @RequestBody VerifyAccountPinRequest req
    ) {
        return service.verifyAccountPin(req.getUserKey(), accountNo, req.getAccountPin());
    }

    @Operation(summary = "계좌 비밀번호 변경", description = "우리 서비스용 4자리 계좌 비밀번호를 변경합니다.")
    @PatchMapping("/ui/accounts/{accountNo}/pin")
    public Object updateAccountPin(
            @PathVariable String accountNo,
            @Valid @RequestBody UpdateAccountPinRequest req
    ) {
        return service.updateAccountPin(
                req.getUserKey(),
                accountNo,
                req.getCurrentAccountPin(),
                req.getNewAccountPin()
        );
    }

    @Operation(summary = "계좌 상세 조회", description = "금융망 기준 계좌 상세 정보를 조회합니다.")
    @PostMapping("/account/detail")
    public Map<String, Object> getAccount(@Valid @RequestBody AccountRequest req) {
        return service.getAccount(req.getUserKey(), req.getAccountNo());
    }

    @Operation(summary = "예금주 조회", description = "계좌번호 기준 예금주명을 조회합니다.")
    @PostMapping("/account/holder")
    public Map<String, Object> getHolder(@Valid @RequestBody AccountRequest req) {
        return service.getAccountHolder(req.getUserKey(), req.getAccountNo());
    }

    @Operation(summary = "계좌 잔액 조회", description = "계좌의 현재 잔액을 조회합니다.")
    @PostMapping("/account/balance")
    public Map<String, Object> getBalance(@Valid @RequestBody AccountRequest req) {
        return service.getBalance(req.getUserKey(), req.getAccountNo());
    }

    @Operation(summary = "계좌 출금", description = "지정한 계좌에서 금액을 출금합니다.")
    @PostMapping("/account/withdrawal")
    public Map<String, Object> withdraw(@Valid @RequestBody TransactionRequest req) {
        return service.withdraw(
                req.getUserKey(),
                req.getAccountNo(),
                req.getTransactionBalance(),
                req.getTransactionSummary()
        );
    }

    @Operation(summary = "계좌 입금", description = "지정한 계좌에 금액을 입금합니다.")
    @PostMapping("/account/deposit")
    public Map<String, Object> deposit(@Valid @RequestBody TransactionRequest req) {
        return service.deposit(
                req.getUserKey(),
                req.getAccountNo(),
                req.getTransactionBalance(),
                req.getTransactionSummary()
        );
    }

    @Operation(summary = "계좌 이체", description = "출금 계좌 PIN 검증 후 계좌 이체를 수행합니다.")
    @PostMapping("/account/transfer")
    public Map<String, Object> transfer(@Valid @RequestBody TransferRequest req) {
        return service.transfer(
                req.getUserKey(),
                req.getDepositAccountNo(),
                req.getWithdrawalAccountNo(),
                req.getTransactionBalance(),
                req.getDepositTransactionSummary(),
                req.getWithdrawalTransactionSummary(),
                req.getAccountPin()
        );
    }

    @Operation(summary = "이체 한도 변경", description = "계좌의 1회/1일 이체 한도를 변경합니다.")
    @PostMapping("/account/transfer-limit")
    public Map<String, Object> updateTransferLimit(@Valid @RequestBody UpdateTransferLimitRequest req) {
        return service.updateTransferLimit(
                req.getUserKey(),
                req.getAccountNo(),
                req.getOneTimeTransferLimit(),
                req.getDailyTransferLimit()
        );
    }

    @Operation(
            summary = "거래내역 목록 조회",
            description = "조회 기간 기준 거래내역 목록을 조회합니다.\n\n" +
                    "**transactionType 값**\n" +
                    "- `A` : 전체 (기본값)\n" +
                    "- `M` : 입금\n" +
                    "- `D` : 출금\n\n" +
                    "**orderByType 값**\n" +
                    "- `DESC` : 최신순 (기본값)\n" +
                    "- `ASC` : 오래된순"
    )
    @PostMapping("/account/history")
    public Map<String, Object> getHistory(@Valid @RequestBody TransactionHistoryRequest req) {
        return service.getTransactionHistory(
                req.getUserKey(),
                req.getAccountNo(),
                req.getStartDate(),
                req.getEndDate(),
                req.getTransactionType() == null || req.getTransactionType().isBlank() ? "A" : req.getTransactionType(),
                req.getOrderByType() == null || req.getOrderByType().isBlank() ? "DESC" : req.getOrderByType()
        );
    }

    @Operation(summary = "거래내역 상세 조회", description = "거래 고유 번호 기준 상세 거래내역을 조회합니다.")
    @PostMapping("/account/history/detail")
    public Map<String, Object> getHistoryDetail(@Valid @RequestBody TransactionHistoryDetailRequest req) {
        return service.getTransactionHistorySingle(
                req.getUserKey(),
                req.getAccountNo(),
                req.getTransactionUniqueNo()
        );
    }

    @Operation(summary = "이체 완료 상세 조회", description = "이체 완료 화면에 필요한 거래 상세 정보를 조회합니다.")
    @GetMapping("/ui/transfer-completion")
    public Object getTransferCompletion(
            @RequestParam String userKey,
            @RequestParam String accountNo,
            @RequestParam String transactionUniqueNo
    ) {
        return service.getTransferCompletion(userKey, accountNo, transactionUniqueNo);
    }

    @Operation(summary = "계좌 해지", description = "계좌를 해지하고 필요 시 환불 계좌로 잔액을 이동합니다.")
    @PostMapping("/account/close")
    public Map<String, Object> closeAccount(@Valid @RequestBody CloseAccountRequest req) {
        return service.closeAccount(req.getUserKey(), req.getAccountNo(), req.getRefundAccountNo());
    }
}
