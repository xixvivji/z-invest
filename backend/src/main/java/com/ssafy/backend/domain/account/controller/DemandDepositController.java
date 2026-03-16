package com.ssafy.backend.domain.account.controller;

import com.ssafy.backend.global.config.SsafyApiProperties;
import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.service.DemandDepositService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "2. 수시입출금 API", description = "SSAFY 금융망 수시입출금 14개 API - 상품/계좌/입출금/이체/거래내역/해지")
@RestController
@RequestMapping("/api/demand-deposit")
@RequiredArgsConstructor
public class DemandDepositController {

    private final DemandDepositService service;
    private final SsafyApiProperties props;

    // ============================================================
    // 상품
    // ============================================================

    @Operation(
        summary = "수시입출금 상품 등록",
        description = "은행별 수시입출금 상품을 등록합니다. userKey 불필요.",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "bankCode": "999",
                  "accountName": "테스트 상품",
                  "accountDescription": "테스트용 수시입출금 상품"
                }
                """))
        )
    )
    @PostMapping("/product")
    public Map<String, Object> createProduct(@RequestBody Map<String, String> req) {
        return service.createProduct(req.get("bankCode"), req.get("accountName"), req.get("accountDescription"));
    }

    @Operation(
        summary = "수시입출금 상품 목록 조회",
        description = "등록된 수시입출금 상품 전체 목록을 조회합니다. userKey 불필요.\n\n" +
                      "응답의 `REC[].accountTypeUniqueNo` 값을 계좌 생성 시 사용합니다.\n\n" +
                      "**기본 accountTypeUniqueNo**: `999-1-b1a1b45d31ca4c`"
    )
    @GetMapping("/product")
    public Map<String, Object> listProducts() {
        return service.listProducts();
    }

    // ============================================================
    // 계좌
    // ============================================================

    @Operation(
        summary = "계좌 생성",
        description = "사용자 계좌를 생성합니다. 성공 시 accountNo를 로컬 DB에 저장합니다.\n\n" +
                      "- `accountTypeUniqueNo` 미입력 시 기본값 `999-1-b1a1b45d31ca4c` 사용\n" +
                      "- 개인 계좌는 1인 1개 제한 (서비스 레이어에서 검증)\n" +
                      "- 모임 계좌는 리더 기준 최대 5개",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "accountTypeUniqueNo": "999-1-b1a1b45d31ca4c"
                }
                """))
        )
    )
    @PostMapping("/account")
    public Map<String, Object> createAccount(@RequestBody Map<String, String> req) {
        String typeNo = req.getOrDefault("accountTypeUniqueNo", props.getAccountTypeUniqueNo());
        return service.createAccount(req.get("userKey"), typeNo);
    }

    @Operation(
        summary = "계좌 목록 조회 (SSAFY)",
        description = "SSAFY 금융망에서 해당 userKey의 계좌 전체 목록을 조회합니다.",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e"
                }
                """))
        )
    )
    @PostMapping("/account/list")
    public Map<String, Object> listAccounts(@RequestBody Map<String, String> req) {
        return service.listAccounts(req.get("userKey"));
    }

    @Operation(
        summary = "계좌 목록 조회 (로컬 DB)",
        description = "로컬 DB에 저장된 계좌 목록을 조회합니다. SSAFY API 호출 없이 DB에서 직접 반환.",
        parameters = @Parameter(name = "userKey", description = "사용자 userKey", required = true, example = "cf1d49ba-663b-495d-9227-fc2643aa7c5e")
    )
    @GetMapping("/account/local")
    public List<Account> listLocalAccounts(@RequestParam String userKey) {
        return service.listLocalAccounts(userKey);
    }

    @Operation(
        summary = "계좌 단건 조회",
        description = "특정 계좌번호의 상세 정보를 조회합니다.",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "accountNo": "0011234567890"
                }
                """))
        )
    )
    @PostMapping("/account/detail")
    public Map<String, Object> getAccount(@RequestBody Map<String, String> req) {
        return service.getAccount(req.get("userKey"), req.get("accountNo"));
    }

    @Operation(
        summary = "예금주 조회",
        description = "계좌번호로 예금주명을 조회합니다.",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "accountNo": "0011234567890"
                }
                """))
        )
    )
    @PostMapping("/account/holder")
    public Map<String, Object> getHolder(@RequestBody Map<String, String> req) {
        return service.getAccountHolder(req.get("userKey"), req.get("accountNo"));
    }

    @Operation(
        summary = "계좌 잔액 조회",
        description = "특정 계좌의 현재 잔액을 조회합니다.",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "accountNo": "0011234567890"
                }
                """))
        )
    )
    @PostMapping("/account/balance")
    public Map<String, Object> getBalance(@RequestBody Map<String, String> req) {
        return service.getBalance(req.get("userKey"), req.get("accountNo"));
    }

    // ============================================================
    // 입출금/이체
    // ============================================================

    @Operation(
        summary = "계좌 출금",
        description = "계좌에서 금액을 출금합니다.\n\n" +
                      "**실패 케이스**\n" +
                      "- 잔액 부족\n" +
                      "- 1회 이체 한도 초과\n" +
                      "- 1일 이체 한도 초과",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "accountNo": "0011234567890",
                  "transactionBalance": "10000",
                  "transactionSummary": "테스트 출금"
                }
                """))
        )
    )
    @PostMapping("/account/withdrawal")
    public Map<String, Object> withdraw(@RequestBody Map<String, String> req) {
        return service.withdraw(req.get("userKey"), req.get("accountNo"),
                req.get("transactionBalance"), req.get("transactionSummary"));
    }

    @Operation(
        summary = "계좌 입금",
        description = "계좌에 금액을 입금합니다.",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "accountNo": "0011234567890",
                  "transactionBalance": "50000",
                  "transactionSummary": "테스트 입금"
                }
                """))
        )
    )
    @PostMapping("/account/deposit")
    public Map<String, Object> deposit(@RequestBody Map<String, String> req) {
        return service.deposit(req.get("userKey"), req.get("accountNo"),
                req.get("transactionBalance"), req.get("transactionSummary"));
    }

    @Operation(
        summary = "계좌 이체",
        description = "출금 계좌에서 입금 계좌로 금액을 이체합니다.\n\n" +
                      "- `userKey`: 출금 계좌 소유자의 userKey\n" +
                      "- `withdrawalAccountNo`: 출금 계좌번호\n" +
                      "- `depositAccountNo`: 입금 계좌번호\n\n" +
                      "**실패 케이스**\n" +
                      "- 잔액 부족\n" +
                      "- 이체 한도 초과",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "withdrawalAccountNo": "0011234567890",
                  "depositAccountNo": "0019876543210",
                  "transactionBalance": "30000",
                  "withdrawalTransactionSummary": "이체 출금",
                  "depositTransactionSummary": "이체 입금"
                }
                """))
        )
    )
    @PostMapping("/account/transfer")
    public Map<String, Object> transfer(@RequestBody Map<String, String> req) {
        return service.transfer(
                req.get("userKey"),
                req.get("depositAccountNo"),
                req.get("withdrawalAccountNo"),
                req.get("transactionBalance"),
                req.get("depositTransactionSummary"),
                req.get("withdrawalTransactionSummary")
        );
    }

    @Operation(
        summary = "계좌 이체 한도 변경",
        description = "1회/1일 이체 한도를 변경합니다.\n\n" +
                      "- 1회 이체 한도 범위: 1원 ~ 100억\n" +
                      "- 1일 이체 한도 범위: 1원 ~ 2,000억",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "accountNo": "0011234567890",
                  "oneTimeTransferLimit": "1000000000",
                  "dailyTransferLimit": "10000000000"
                }
                """))
        )
    )
    @PostMapping("/account/transfer-limit")
    public Map<String, Object> updateTransferLimit(@RequestBody Map<String, String> req) {
        return service.updateTransferLimit(
                req.get("userKey"), req.get("accountNo"),
                req.get("oneTimeTransferLimit"), req.get("dailyTransferLimit")
        );
    }

    // ============================================================
    // 거래내역
    // ============================================================

    @Operation(
        summary = "거래 내역 목록 조회",
        description = "기간/유형/정렬 조건으로 거래내역을 조회합니다.\n\n" +
                      "- `startDate` / `endDate`: `yyyyMMdd` 형식\n" +
                      "- `transactionType`: `M`(전체), `D`(출금), `C`(입금)\n" +
                      "- `orderByType`: `ASC`(오래된순), `DESC`(최신순)",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "accountNo": "0011234567890",
                  "startDate": "20240101",
                  "endDate": "20261231",
                  "transactionType": "M",
                  "orderByType": "DESC"
                }
                """))
        )
    )
    @PostMapping("/account/history")
    public Map<String, Object> getHistory(@RequestBody Map<String, String> req) {
        return service.getTransactionHistory(
                req.get("userKey"), req.get("accountNo"),
                req.get("startDate"), req.get("endDate"),
                req.getOrDefault("transactionType", "M"),
                req.getOrDefault("orderByType", "DESC")
        );
    }

    @Operation(
        summary = "거래 내역 단건 조회",
        description = "거래고유번호(`transactionUniqueNo`)로 특정 거래내역 1건을 조회합니다.",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "accountNo": "0011234567890",
                  "transactionUniqueNo": "20260309143022000001"
                }
                """))
        )
    )
    @PostMapping("/account/history/detail")
    public Map<String, Object> getHistoryDetail(@RequestBody Map<String, String> req) {
        return service.getTransactionHistorySingle(
                req.get("userKey"), req.get("accountNo"), req.get("transactionUniqueNo")
        );
    }

    // ============================================================
    // 계좌 해지
    // ============================================================

    @Operation(
        summary = "계좌 해지",
        description = "계좌를 해지합니다.\n\n" +
                      "- 잔액이 0원이면 `refundAccountNo` 생략 가능\n" +
                      "- 잔액이 있으면 `refundAccountNo`(환급 계좌) 필수",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            content = @Content(examples = @ExampleObject(value = """
                {
                  "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                  "accountNo": "0011234567890",
                  "refundAccountNo": "0019876543210"
                }
                """))
        )
    )
    @PostMapping("/account/close")
    public Map<String, Object> closeAccount(@RequestBody Map<String, String> req) {
        return service.closeAccount(req.get("userKey"), req.get("accountNo"), req.get("refundAccountNo"));
    }
}
