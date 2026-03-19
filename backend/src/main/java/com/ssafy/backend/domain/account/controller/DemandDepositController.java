package com.ssafy.backend.domain.account.controller;

import com.ssafy.backend.domain.account.dto.CreateDemandDepositAccountRequest;
import com.ssafy.backend.domain.account.dto.TransferRequest;
import com.ssafy.backend.domain.account.dto.UpdateAccountPinRequest;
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

    @Operation(summary = "입출금 상품 생성", description = "수시입출금 상품을 생성합니다. 운영 또는 초기 세팅 용도로 사용하는 API입니다.")
    @PostMapping("/product")
    public Map<String, Object> createProduct(@RequestBody Map<String, String> req) {
        return service.createProduct(req.get("bankCode"), req.get("accountName"), req.get("accountDescription"));
    }

    @Operation(summary = "입출금 상품 목록 조회", description = "등록된 수시입출금 상품 목록을 조회합니다.")
    @GetMapping("/product")
    public Map<String, Object> listProducts() {
        return service.listProducts();
    }

    @Operation(
            summary = "입출금 계좌 생성",
            description = """
                    PERSONAL 입출금 계좌를 생성합니다.

                    accountTypeUniqueNo를 전달하지 않으면 기본 상품 번호를 사용합니다.
                    생성이 완료되면 금융망 응답을 로컬 account 테이블에도 반영합니다.
                    """
    )
    @PostMapping("/account")
    public Map<String, Object> createAccount(@Valid @RequestBody CreateDemandDepositAccountRequest req) {
        String typeNo = req.getAccountTypeUniqueNo() == null || req.getAccountTypeUniqueNo().isBlank()
                ? props.getAccountTypeUniqueNo()
                : req.getAccountTypeUniqueNo();
        return service.createAccount(
                req.getUserKey(),
                typeNo,
                req.getAccountPin(),
                req.getAccountName()
        );
    }

    @Operation(summary = "금융망 계좌 목록 조회", description = "금융망 기준 계좌 목록을 조회합니다.")
    @PostMapping("/account/list")
    public Map<String, Object> listAccounts(@RequestBody Map<String, String> req) {
        return service.listAccounts(req.get("userKey"));
    }

    @Operation(summary = "로컬 계좌 목록 조회", description = "로컬 DB account 테이블 기준 계좌 목록을 조회합니다.")
    @GetMapping("/account/local")
    public List<Account> listLocalAccounts(@RequestParam String userKey) {
        return service.listLocalAccounts(userKey);
    }

    @Operation(
            summary = "계좌 요약 목록 조회",
            description = """
                    이체 화면과 계좌 선택 화면에 사용할 계좌 요약 목록을 조회합니다.

                    응답에는 계좌번호, 계좌명, 계좌 유형, 현재 잔액 등의 핵심 정보가 포함됩니다.
                    """
    )
    @GetMapping("/ui/accounts")
    public Object getAccountSummaries(@RequestParam String userKey) {
        return service.getAccountSummaries(userKey);
    }

    @Operation(
            summary = "이체 화면 초기 데이터 조회",
            description = """
                    이체 화면 진입 시 필요한 초기 데이터를 한 번에 조회합니다.

                    응답에는 계좌 목록, 최근 수취인 목록, 최근 이체내역 요약이 포함됩니다.
                    """
    )
    @GetMapping("/ui/transfer-setup")
    public Object getTransferSetup(@RequestParam String userKey) {
        return service.getTransferSetup(userKey);
    }

    @Operation(
            summary = "계좌 관리 상세 조회",
            description = """
                    계좌 관리 화면에 필요한 단일 계좌 상세 정보를 조회합니다.

                    응답에는 계좌번호, 계좌명, 계좌 종류, 통화, 잔액 등이 포함됩니다.
                    """
    )
    @GetMapping("/ui/accounts/{accountNo}")
    public Object getAccountManagement(@RequestParam String userKey, @PathVariable String accountNo) {
        return service.getAccountManagement(userKey, accountNo);
    }

    @Operation(
            summary = "계좌 닉네임 변경",
            description = """
                    로컬 DB에 저장된 계좌 이름을 변경합니다.

                    이 API는 화면 표시용 닉네임을 바꾸는 용도이며,
                    금융망 원본 계좌명 자체를 변경하는 것은 아닙니다.
                    """
    )
    @PatchMapping("/ui/accounts/{accountNo}/nickname")
    public Object updateAccountNickname(@PathVariable String accountNo, @RequestBody Map<String, String> req) {
        return service.updateAccountNickname(req.get("userKey"), accountNo, req.get("accountName"));
    }

    @PostMapping("/ui/accounts/{accountNo}/pin/verify")
    public Map<String, Object> verifyAccountPin(
            @PathVariable String accountNo,
            @Valid @RequestBody VerifyAccountPinRequest req
    ) {
        return service.verifyAccountPin(req.getUserKey(), accountNo, req.getAccountPin());
    }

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
    public Map<String, Object> getAccount(@RequestBody Map<String, String> req) {
        return service.getAccount(req.get("userKey"), req.get("accountNo"));
    }

    @Operation(summary = "예금주 조회", description = "계좌번호 기준 예금주명을 조회합니다.")
    @PostMapping("/account/holder")
    public Map<String, Object> getHolder(@RequestBody Map<String, String> req) {
        return service.getAccountHolder(req.get("userKey"), req.get("accountNo"));
    }

    @Operation(summary = "계좌 잔액 조회", description = "계좌의 현재 잔액을 조회합니다.")
    @PostMapping("/account/balance")
    public Map<String, Object> getBalance(@RequestBody Map<String, String> req) {
        return service.getBalance(req.get("userKey"), req.get("accountNo"));
    }

    @Operation(
            summary = "계좌 출금",
            description = """
                    지정한 계좌에서 금액을 출금합니다.

                    주식 매수, 그룹 예수금 충전, 테스트용 자금 이동 등에 재사용되는 기본 출금 API입니다.
                    """
    )
    @PostMapping("/account/withdrawal")
    public Map<String, Object> withdraw(@RequestBody Map<String, String> req) {
        return service.withdraw(
                req.get("userKey"),
                req.get("accountNo"),
                req.get("transactionBalance"),
                req.get("transactionSummary")
        );
    }

    @Operation(
            summary = "계좌 입금",
            description = """
                    지정한 계좌에 금액을 입금합니다.

                    주식 매도 정산, 그룹 예수금 정산, 테스트용 자금 입금 등에 재사용되는 기본 입금 API입니다.
                    """
    )
    @PostMapping("/account/deposit")
    public Map<String, Object> deposit(@RequestBody Map<String, String> req) {
        return service.deposit(
                req.get("userKey"),
                req.get("accountNo"),
                req.get("transactionBalance"),
                req.get("transactionSummary")
        );
    }

    @Operation(
            summary = "계좌 이체",
            description = """
                    출금 계좌에서 입금 계좌로 금액을 이체합니다.

                    이체 금액, 출금 계좌, 입금 계좌, 입출금 요약 문구를 함께 전달해야 합니다.
                    """
    )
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

    @Operation(
            summary = "이체 한도 변경",
            description = "계좌의 1회 이체 한도와 1일 이체 한도를 변경합니다."
    )
    @PostMapping("/account/transfer-limit")
    public Map<String, Object> updateTransferLimit(@RequestBody Map<String, String> req) {
        return service.updateTransferLimit(
                req.get("userKey"),
                req.get("accountNo"),
                req.get("oneTimeTransferLimit"),
                req.get("dailyTransferLimit")
        );
    }

    @Operation(
            summary = "거래내역 목록 조회",
            description = """
                    계좌의 거래내역 목록을 조회합니다.

                    조회 기간, 거래 유형, 정렬 방향을 전달할 수 있으며,
                    입금·출금·이체 내역을 화면 목록 형태로 구성할 때 사용합니다.
                    """
    )
    @PostMapping("/account/history")
    public Map<String, Object> getHistory(@RequestBody Map<String, String> req) {
        return service.getTransactionHistory(
                req.get("userKey"),
                req.get("accountNo"),
                req.get("startDate"),
                req.get("endDate"),
                req.getOrDefault("transactionType", "M"),
                req.getOrDefault("orderByType", "DESC")
        );
    }

    @Operation(
            summary = "거래내역 상세 조회",
            description = "transactionUniqueNo를 기준으로 단일 거래 상세 정보를 조회합니다."
    )
    @PostMapping("/account/history/detail")
    public Map<String, Object> getHistoryDetail(@RequestBody Map<String, String> req) {
        return service.getTransactionHistorySingle(
                req.get("userKey"),
                req.get("accountNo"),
                req.get("transactionUniqueNo")
        );
    }

    @Operation(
            summary = "이체 완료 화면용 단건 조회",
            description = """
                    이체 완료 화면에 필요한 단일 거래 상세 정보를 조회합니다.

                    거래 고유번호와 출금 계좌번호를 기반으로 거래 결과를 조회하며,
                    거래일시, 금액, 요약 문구, 수취인 정보, 처리 상태를 반환합니다.
                    """
    )
    @GetMapping("/ui/transfer-completion")
    public Object getTransferCompletion(
            @RequestParam String userKey,
            @RequestParam String accountNo,
            @RequestParam String transactionUniqueNo
    ) {
        return service.getTransferCompletion(userKey, accountNo, transactionUniqueNo);
    }

    @Operation(
            summary = "계좌 해지",
            description = """
                    지정한 계좌를 해지하고 잔액을 환급 계좌로 돌려보냅니다.

                    환급 계좌번호를 함께 전달해야 하며,
                    금융망 해지 처리 결과를 그대로 반환합니다.
                    """
    )
    @PostMapping("/account/close")
    public Map<String, Object> closeAccount(@RequestBody Map<String, String> req) {
        return service.closeAccount(req.get("userKey"), req.get("accountNo"), req.get("refundAccountNo"));
    }
}
