package com.ssafy.backend.domain.auth.controller;

import com.ssafy.backend.domain.auth.dto.LoginResponse;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.auth.service.AuthService;
import com.ssafy.backend.global.config.SsafyOAuthProperties;
import com.ssafy.backend.global.exception.NotFoundException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.Map;

@Tag(name = "Auth", description = "SSAFY OAuth 로그인 및 JWT 관리")
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Slf4j
public class AuthController {

    private final AuthService authService;
    private final SsafyOAuthProperties oauthProps;
    private final AppUserRepository appUserRepository;

    @Operation(
        summary = "SSAFY 로그인 URL 반환",
        description = "프론트에서 이 URL로 브라우저를 리다이렉트하면 SSAFY 로그인 화면으로 이동합니다.\n\n" +
                      "**흐름:** 이 URL 반환 → 브라우저 리다이렉트 → SSAFY 로그인 → `/callback` 자동 호출\n\n" +
                      "client_secret은 서버에서만 사용되며 이 응답에 포함되지 않습니다.",
        responses = {
            @ApiResponse(responseCode = "200", description = "로그인 리다이렉트 URL",
                content = @Content(examples = @ExampleObject(value = """
                    {
                      "redirectUrl": "https://project.ssafy.com/oauth/sso-check?client_id=xxx&redirect_uri=http://localhost:8080/api/v1/auth/ssafy/callback&response_type=code"
                    }
                    """)))
        }
    )
    @GetMapping("/ssafy/authorize")
    public ResponseEntity<Map<String, String>> authorize() {
        String url = oauthProps.getAuthorizationUri()
                + "?client_id=" + oauthProps.getClientId()
                + "&redirect_uri=" + oauthProps.getRedirectUri()
                + "&response_type=code";
        return ResponseEntity.ok(Map.of("redirectUrl", url));
    }

    @Operation(
        summary = "SSAFY OAuth 콜백 처리",
        description = "SSAFY 인증 서버가 인가 코드를 전달하는 콜백 엔드포인트입니다.\n\n" +
                      "**직접 호출하지 마세요** — SSAFY 인증 서버가 자동으로 호출합니다.\n\n" +
                      "처리 완료 후 프론트 URL에 토큰을 해시 파라미터로 담아 리다이렉트합니다:\n\n" +
                      "`{frontendUrl}/#access_token={JWT}&refresh_token={JWT}&expires_in={ms}`",
        parameters = {
            @Parameter(name = "code", description = "SSAFY 인가 코드 (SSAFY 서버가 자동 전달)", required = true)
        },
        responses = {
            @ApiResponse(responseCode = "302", description = "프론트로 리다이렉트 (access_token 해시 포함)"),
            @ApiResponse(responseCode = "500", description = "토큰 교환 또는 사용자 정보 조회 실패")
        }
    )
    @GetMapping("/ssafy/callback")
    public void callback(@RequestParam String code,
                         HttpServletResponse response) throws IOException {
        log.info("SSAFY OAuth 콜백 수신: code length={}", code.length());

        LoginResponse login = authService.processOAuthCallback(code);

        // 프론트 SPA로 리다이렉트 (해시 파라미터 — URL에 토큰이 서버로 전달되지 않음)
        String redirectUrl = oauthProps.getFrontendRedirectUri()
                + "#access_token=" + login.getAccessToken()
                + "&refresh_token=" + login.getRefreshToken()
                + "&expires_in=" + login.getExpiresIn();

        response.sendRedirect(redirectUrl);
    }

    @Operation(
        summary = "Access Token 갱신",
        description = "만료된 Access Token을 Refresh Token으로 갱신합니다.\n\nRefresh Token도 함께 갱신됩니다 (Rotation).",
        requestBody = @io.swagger.v3.oas.annotations.parameters.RequestBody(
            required = true,
            content = @Content(
                mediaType = "application/json",
                schema = @Schema(implementation = Map.class),
                examples = @ExampleObject(value = """
                    {
                      "refreshToken": "eyJhbGciOiJIUzI1NiJ9..."
                    }
                    """)
            )
        ),
        responses = {
            @ApiResponse(responseCode = "200", description = "새 토큰 발급 성공"),
            @ApiResponse(responseCode = "400", description = "refreshToken 누락"),
            @ApiResponse(responseCode = "401", description = "만료 또는 유효하지 않은 Refresh Token")
        }
    )
    @PostMapping("/refresh")
    public ResponseEntity<LoginResponse> refresh(@RequestBody Map<String, String> body) {
        String refreshToken = body.get("refreshToken");
        if (refreshToken == null || refreshToken.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(authService.refresh(refreshToken));
    }

    @Operation(
        summary = "현재 로그인 사용자 정보 (JWT 필요)",
        description = "JWT Access Token으로 현재 로그인한 사용자 정보를 반환합니다.",
        responses = {
            @ApiResponse(responseCode = "200", description = "사용자 정보"),
            @ApiResponse(responseCode = "401", description = "토큰 없음 또는 만료")
        }
    )
    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> me(@AuthenticationPrincipal String userId) {
        AppUser user = appUserRepository.findById(Long.valueOf(userId))
                .orElseThrow(() -> new NotFoundException("존재하지 않는 사용자입니다."));

        return ResponseEntity.ok(Map.of(
                "userId",   user.getId(),
                "email",    user.getEmail(),
                "name",     user.getName(),
                "provider", user.getProvider()
        ));
    }
}
