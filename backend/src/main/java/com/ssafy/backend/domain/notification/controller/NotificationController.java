package com.ssafy.backend.domain.notification.controller;

import com.ssafy.backend.domain.notification.dto.NotificationSettingsResponse;
import com.ssafy.backend.domain.notification.dto.NotificationSettingsUpdateRequest;
import com.ssafy.backend.domain.notification.dto.PushTokenRegisterRequest;
import com.ssafy.backend.domain.notification.service.NotificationSettingsService;
import com.ssafy.backend.domain.notification.service.PushTokenService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationSettingsService notificationSettingsService;
    private final PushTokenService pushTokenService;

    @GetMapping("/me/settings")
    public ResponseEntity<ApiResponse<NotificationSettingsResponse>> getMySettings(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(notificationSettingsService.getMySettings(userId));
    }

    @PutMapping("/me/settings")
    public ResponseEntity<ApiResponse<NotificationSettingsResponse>> updateMySettings(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody NotificationSettingsUpdateRequest request
    ) {
        return ApiResponses.ok(notificationSettingsService.updateMySettings(userId, request));
    }

    @PostMapping("/me/token")
    public ResponseEntity<ApiResponse<Void>> registerToken(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody PushTokenRegisterRequest request
    ) {
        pushTokenService.registerToken(userId, request);
        return ApiResponses.ok(null);
    }

    @DeleteMapping("/me/token")
    public ResponseEntity<ApiResponse<Void>> deleteToken(
            @AuthenticationPrincipal String userId,
            @RequestParam String token
    ) {
        pushTokenService.deleteToken(userId, token);
        return ApiResponses.ok(null);
    }
}
