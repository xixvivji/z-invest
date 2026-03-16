package com.ssafy.backend.domain.auth.controller;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.auth.service.FinanceLinkService;
import com.ssafy.backend.domain.member.entity.Member;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@Tag(name = "0-1. 금융망 연동 API", description = "금융망 userKey Lazy Provisioning (JWT 필요)")
@RestController
@RequestMapping("/api/v1/finance")
@RequiredArgsConstructor
@Slf4j
public class FinanceLinkController {

    private final FinanceLinkService financeLinkService;
    private final AppUserRepository appUserRepository;

    @Operation(
        summary = "금융망 userKey 조회/자동 발급 🔒",
        description = "로그인한 사용자의 금융망 userKey를 반환합니다.\n\n" +
                      "**Lazy Provisioning:** 최초 호출 시 금융망 계정을 자동으로 생성 또는 조회하며,\n" +
                      "이후 호출부터는 DB에서 즉시 반환합니다.\n\n" +
                      "**Idempotent:** 여러 번 호출해도 동일한 userKey를 반환합니다. 중복 생성되지 않습니다.\n\n" +
                      "**장애 격리:** 금융망 오류 시 503을 반환하지만 서비스 로그인에는 영향이 없습니다.\n\n" +
                      "반환된 userKey는 이후 계좌/입출금/이체 등 모든 금융 API 호출에 사용하세요.\n\n" +
                      "**인증 필요:** 우측 상단 Authorize 버튼에서 accessToken 입력 후 호출하세요.",
        security = @SecurityRequirement(name = "BearerAuth"),
        responses = {
            @ApiResponse(responseCode = "200", description = "성공 — userKey 반환",
                content = @Content(examples = @ExampleObject(value = """
                    {
                      "userKey": "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                      "userId":  "user@ssafy.com",
                      "status":  "LINKED"
                    }
                    """))),
            @ApiResponse(responseCode = "401", description = "토큰 없음 또는 만료",
                content = @Content(examples = @ExampleObject(value = """
                    {
                      "status": 401,
                      "error":  "Unauthorized"
                    }
                    """))),
            @ApiResponse(responseCode = "503", description = "금융망 연동 실패 (금융망 장애 또는 API 오류)",
                content = @Content(examples = @ExampleObject(value = """
                    {
                      "status":  "FAILED",
                      "message": "금융망 연동 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요."
                    }
                    """)))
        }
    )
    @PostMapping("/userkey")
    public ResponseEntity<Map<String, Object>> getUserKey(
            @AuthenticationPrincipal String userId) {

        AppUser appUser = appUserRepository.findById(Long.valueOf(userId))
                .orElseThrow(() -> new IllegalStateException("AppUser not found"));

        try {
            String userKey = financeLinkService.getOrProvisionUserKey(appUser);
            return ResponseEntity.ok(Map.of(
                    "userKey", userKey,
                    "userId",  appUser.getEmail(),
                    "status",  "LINKED"
            ));
        } catch (RuntimeException e) {
            log.error("금융망 userKey 확보 실패: userId={}, error={}", appUser.getEmail(), e.getMessage());
            return ResponseEntity.status(503).body(Map.of(
                    "status",  "FAILED",
                    "message", "금융망 연동 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요."
            ));
        }
    }

    @Operation(
        summary = "금융망 연동 현황 조회 🔒",
        description = "현재 로그인한 사용자의 금융망 연동 정보를 조회합니다.\n\n" +
                      "금융망 API를 호출하지 않고 DB에서만 조회합니다.\n\n" +
                      "- `linkStatus: PENDING` — 아직 금융망에 연동되지 않은 상태\n" +
                      "- `linkStatus: LINKED` — 금융망 연동 완료, userKey 사용 가능\n" +
                      "- `linkStatus: FAILED` — 연동 시도 실패 (재시도 필요)\n\n" +
                      "**인증 필요:** 우측 상단 Authorize 버튼에서 accessToken 입력 후 호출하세요.",
        security = @SecurityRequirement(name = "BearerAuth"),
        responses = {
            @ApiResponse(responseCode = "200", description = "연동 완료 상태",
                content = @Content(examples = {
                    @ExampleObject(name = "연동 완료", value = """
                        {
                          "appUserId":       1,
                          "email":           "user@ssafy.com",
                          "name":            "홍길동",
                          "financeUserId":   "user@ssafy.com",
                          "financeUserKey":  "cf1d49ba-663b-495d-9227-fc2643aa7c5e",
                          "institutionCode": "00100",
                          "linkStatus":      "LINKED",
                          "linkedAt":        "2024-03-04T12:41:30"
                        }
                        """),
                    @ExampleObject(name = "미연동 상태", value = """
                        {
                          "appUserId":  1,
                          "email":      "user@ssafy.com",
                          "name":       "홍길동",
                          "linkStatus": "PENDING"
                        }
                        """)
                })),
            @ApiResponse(responseCode = "401", description = "토큰 없음 또는 만료",
                content = @Content(examples = @ExampleObject(value = """
                    {
                      "status": 401,
                      "error":  "Unauthorized"
                    }
                    """)))
        }
    )
    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getFinanceInfo(
            @AuthenticationPrincipal String userId) {

        AppUser appUser = appUserRepository.findById(Long.valueOf(userId))
                .orElseThrow(() -> new IllegalStateException("AppUser not found"));

        Member linked = financeLinkService.getLinkedMember(appUser);

        Map<String, Object> result = new HashMap<>();
        result.put("appUserId", appUser.getId());
        result.put("email",     appUser.getEmail());
        result.put("name",      appUser.getName());
        if (linked != null) {
            result.put("financeUserId",   linked.getUserId());
            result.put("financeUserKey",  linked.getUserKey());
            result.put("institutionCode", linked.getInstitutionCode());
            result.put("linkStatus",      linked.getFinanceLinkStatus());
            result.put("linkedAt",        linked.getFinanceLinkedAt());
        } else {
            result.put("linkStatus", "PENDING");
        }
        return ResponseEntity.ok(result);
    }
}
