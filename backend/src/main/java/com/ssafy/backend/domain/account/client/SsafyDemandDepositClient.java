package com.ssafy.backend.domain.account.client;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.backend.global.config.SsafyApiProperties;
import com.ssafy.backend.global.dto.SsafyRequestHeader;
import com.ssafy.backend.global.util.HeaderBuilder;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * SSAFY 수시입출금 API 클라이언트 (14개 API)
 *
 * 요청 구조: { "Header": {...}, ...body }
 * 응답 구조: { "Header": { "responseCode": "H0000", ... }, "REC": {...} or [...] }
 * 에러 구조: { "Header": { "responseCode": "Exxx", "responseMessage": "..." } }
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class SsafyDemandDepositClient {

    private final RestTemplate restTemplate;
    private final SsafyApiProperties props;
    private final HeaderBuilder headerBuilder;
    private final ObjectMapper objectMapper;

    private static final String BASE = "/ssafy/api/v1/edu/demandDeposit";

    // ============================================================
    // 1. 상품 등록 (userKey 불필요)
    // ============================================================
    public Map<String, Object> createProduct(String bankCode, String accountName, String accountDescription) {
        SsafyRequestHeader header = headerBuilder.build("createDemandDeposit");
        Map<String, Object> body = Map.of(
                "bankCode", bankCode,
                "accountName", accountName,
                "accountDescription", accountDescription
        );
        return post(BASE + "/createDemandDeposit", header, body);
    }

    // ============================================================
    // 2. 상품 조회 (userKey 불필요)
    // ============================================================
    public Map<String, Object> listProducts() {
        SsafyRequestHeader header = headerBuilder.build("inquireDemandDepositList");
        return post(BASE + "/inquireDemandDepositList", header, Map.of());
    }

    // ============================================================
    // 3. 계좌 생성
    // ============================================================
    public Map<String, Object> createAccount(String userKey, String accountTypeUniqueNo) {
        SsafyRequestHeader header = headerBuilder.buildWithUserKey("createDemandDepositAccount", userKey);
        Map<String, Object> body = Map.of("accountTypeUniqueNo", accountTypeUniqueNo);
        return post(BASE + "/createDemandDepositAccount", header, body);
    }

    // ============================================================
    // 4. 계좌 목록 조회
    // ============================================================
    public Map<String, Object> listAccounts(String userKey) {
        SsafyRequestHeader header = headerBuilder.buildWithUserKey("inquireDemandDepositAccountList", userKey);
        return post(BASE + "/inquireDemandDepositAccountList", header, Map.of());
    }

    // ============================================================
    // 5. 계좌 조회 (단건)
    // ============================================================
    public Map<String, Object> getAccount(String userKey, String accountNo) {
        SsafyRequestHeader header = headerBuilder.buildWithUserKey("inquireDemandDepositAccount", userKey);
        Map<String, Object> body = Map.of("accountNo", accountNo);
        return post(BASE + "/inquireDemandDepositAccount", header, body);
    }

    // ============================================================
    // 6. 예금주 조회
    // ============================================================
    public Map<String, Object> getAccountHolder(String userKey, String accountNo) {
        SsafyRequestHeader header = headerBuilder.buildWithUserKey("inquireDemandDepositAccountHolderName", userKey);
        Map<String, Object> body = Map.of("accountNo", accountNo);
        return post(BASE + "/inquireDemandDepositAccountHolderName", header, body);
    }

    // ============================================================
    // 7. 계좌 잔액 조회
    // ============================================================
    public Map<String, Object> getBalance(String userKey, String accountNo) {
        SsafyRequestHeader header = headerBuilder.buildWithUserKey("inquireDemandDepositAccountBalance", userKey);
        Map<String, Object> body = Map.of("accountNo", accountNo);
        return post(BASE + "/inquireDemandDepositAccountBalance", header, body);
    }

    // ============================================================
    // 8. 계좌 출금
    // ============================================================
    public Map<String, Object> withdraw(String userKey, String accountNo,
                                        String transactionBalance, String transactionSummary) {
        SsafyRequestHeader header = headerBuilder.buildWithUserKey("updateDemandDepositAccountWithdrawal", userKey);
        Map<String, Object> body = Map.of(
                "accountNo", accountNo,
                "transactionBalance", transactionBalance,
                "transactionSummary", transactionSummary
        );
        return post(BASE + "/updateDemandDepositAccountWithdrawal", header, body);
    }

    // ============================================================
    // 9. 계좌 입금
    // ============================================================
    public Map<String, Object> deposit(String userKey, String accountNo,
                                       String transactionBalance, String transactionSummary) {
        SsafyRequestHeader header = headerBuilder.buildWithUserKey("updateDemandDepositAccountDeposit", userKey);
        Map<String, Object> body = Map.of(
                "accountNo", accountNo,
                "transactionBalance", transactionBalance,
                "transactionSummary", transactionSummary
        );
        return post(BASE + "/updateDemandDepositAccountDeposit", header, body);
    }

    // ============================================================
    // 10. 계좌 이체
    // ============================================================
    public Map<String, Object> transfer(String userKey,
                                        String depositAccountNo, String withdrawalAccountNo,
                                        String transactionBalance,
                                        String depositTransactionSummary,
                                        String withdrawalTransactionSummary) {
        SsafyRequestHeader header = headerBuilder.buildWithUserKey("updateDemandDepositAccountTransfer", userKey);
        Map<String, Object> body = Map.of(
                "depositAccountNo", depositAccountNo,
                "withdrawalAccountNo", withdrawalAccountNo,
                "transactionBalance", transactionBalance,
                "depositTransactionSummary", depositTransactionSummary,
                "withdrawalTransactionSummary", withdrawalTransactionSummary
        );
        return post(BASE + "/updateDemandDepositAccountTransfer", header, body);
    }

    // ============================================================
    // 11. 계좌 이체 한도 변경
    // ============================================================
    public Map<String, Object> updateTransferLimit(String userKey, String accountNo,
                                                    String oneTimeTransferLimit,
                                                    String dailyTransferLimit) {
        SsafyRequestHeader header = headerBuilder.buildWithUserKey("updateTransferLimit", userKey);
        Map<String, Object> body = Map.of(
                "accountNo", accountNo,
                "oneTimeTransferLimit", oneTimeTransferLimit,
                "dailyTransferLimit", dailyTransferLimit
        );
        return post(BASE + "/updateTransferLimit", header, body);
    }

    // ============================================================
    // 12. 계좌 거래 내역 조회
    // ============================================================
    public Map<String, Object> getTransactionHistory(String userKey, String accountNo,
                                                      String startDate, String endDate,
                                                      String transactionType, String orderByType) {
        SsafyRequestHeader header = headerBuilder.buildWithUserKey("inquireTransactionHistoryList", userKey);
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("accountNo", accountNo);
        body.put("startDate", startDate);
        body.put("endDate", endDate);
        body.put("transactionType", transactionType);
        body.put("orderByType", orderByType);
        return post(BASE + "/inquireTransactionHistoryList", header, body);
    }

    // ============================================================
    // 13. 계좌 거래 내역 조회 (단건)
    // ============================================================
    public Map<String, Object> getTransactionHistorySingle(String userKey, String accountNo,
                                                            String transactionUniqueNo) {
        SsafyRequestHeader header = headerBuilder.buildWithUserKey("inquireTransactionHistory", userKey);
        Map<String, Object> body = Map.of(
                "accountNo", accountNo,
                "transactionUniqueNo", transactionUniqueNo
        );
        return post(BASE + "/inquireTransactionHistory", header, body);
    }

    // ============================================================
    // 14. 계좌 해지
    // ============================================================
    public Map<String, Object> closeAccount(String userKey, String accountNo, String refundAccountNo) {
        SsafyRequestHeader header = headerBuilder.buildWithUserKey("deleteDemandDepositAccount", userKey);
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("accountNo", accountNo);
        if (refundAccountNo != null && !refundAccountNo.isBlank()) {
            body.put("refundAccountNo", refundAccountNo);
        }
        return post(BASE + "/deleteDemandDepositAccount", header, body);
    }

    // ============================================================
    // 응답 유틸
    // ============================================================

    /** H0000 이면 성공 */
    @SuppressWarnings("unchecked")
    public boolean isSuccess(Map<String, Object> response) {
        if (response == null) return false;
        Map<String, Object> header = (Map<String, Object>) response.get("Header");
        if (header == null) return false;
        return "H0000".equals(header.get("responseCode"));
    }

    /** Header.responseCode 반환 */
    @SuppressWarnings("unchecked")
    public String getResponseCode(Map<String, Object> response) {
        if (response == null) return null;
        Map<String, Object> header = (Map<String, Object>) response.get("Header");
        if (header == null) return null;
        Object code = header.get("responseCode");
        return code != null ? code.toString() : null;
    }

    /** REC 필드 반환 */
    public Object getRec(Map<String, Object> response) {
        if (response == null) return null;
        return response.get("REC");
    }

    // ============================================================
    // 내부 HTTP 호출
    // ============================================================

    @SuppressWarnings("unchecked")
    private Map<String, Object> post(String path, SsafyRequestHeader header, Map<String, Object> body) {
        Map<String, Object> request = new LinkedHashMap<>();
        request.put("Header", toHeaderMap(header));
        request.putAll(body);

        String url = props.getBaseUrl() + path;
        log.info(
                "SSAFY demand-deposit request header: path={}, apiName={}, transmissionDate={}, transmissionTime={}, institutionCode={}, fintechAppNo={}, institutionTransactionUniqueNo={}, userKeyPresent={}",
                path,
                header.getApiName(),
                header.getTransmissionDate(),
                header.getTransmissionTime(),
                header.getInstitutionCode(),
                header.getFintechAppNo(),
                header.getInstitutionTransactionUniqueNo(),
                header.getUserKey() != null && !header.getUserKey().isBlank()
        );
        log.debug("POST {} \nRequest: {}", url, request);
        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);
            log.debug("Response: {}", response.getBody());
            return response.getBody();
        } catch (HttpClientErrorException e) {
            log.warn("HTTP {} from {}: {}", e.getStatusCode(), url, e.getResponseBodyAsString());
            return parseErrorBody(e.getResponseBodyAsString());
        } catch (Exception e) {
            log.error("Request failed: {}", e.getMessage(), e);
            throw new RuntimeException("SSAFY API 호출 실패: " + e.getMessage(), e);
        }
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> parseErrorBody(String body) {
        try {
            return objectMapper.readValue(body, Map.class);
        } catch (Exception e) {
            return Map.of("responseCode", "UNKNOWN", "responseMessage", body);
        }
    }

    private Map<String, Object> toHeaderMap(SsafyRequestHeader header) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("apiName", header.getApiName());
        map.put("transmissionDate", header.getTransmissionDate());
        map.put("transmissionTime", header.getTransmissionTime());
        map.put("institutionCode", header.getInstitutionCode());
        map.put("fintechAppNo", header.getFintechAppNo());
        map.put("apiServiceCode", header.getApiServiceCode());
        map.put("institutionTransactionUniqueNo", header.getInstitutionTransactionUniqueNo());
        map.put("apiKey", header.getApiKey());
        if (header.getUserKey() != null && !header.getUserKey().isBlank()) {
            map.put("userKey", header.getUserKey());
        }
        return map;
    }
}
