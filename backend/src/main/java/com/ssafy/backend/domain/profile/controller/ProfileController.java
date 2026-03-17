package com.ssafy.backend.domain.profile.controller;

import com.ssafy.backend.domain.profile.dto.FollowStatusResponse;
import com.ssafy.backend.domain.profile.dto.ProfileResponse;
import com.ssafy.backend.domain.profile.service.FollowService;
import com.ssafy.backend.domain.profile.service.ProfileQueryService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "프로필", description = "내 프로필, 공개 프로필, 팔로우 관계를 조회하거나 변경하는 API입니다.")
@RestController
@RequestMapping("/api/v1/profiles")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileQueryService profileQueryService;
    private final FollowService followService;

    @Operation(
            summary = "내 프로필 조회",
            description = """
                    현재 로그인한 사용자의 프로필 정보를 조회합니다.

                    응답에는 기본 사용자 정보, 금융망 연동 상태, 계좌 수, 피드 수,
                    팔로워 수, 팔로잉 수, 대표 계좌 요약 정보가 포함됩니다.
                    """
    )
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<ProfileResponse>> getMyProfile(@AuthenticationPrincipal String userId) {
        return ApiResponses.ok(profileQueryService.getMyProfile(userId));
    }

    @Operation(
            summary = "공개 프로필 조회",
            description = """
                    특정 사용자의 공개 프로필 정보를 조회합니다.

                    현재 로그인한 사용자가 해당 사용자를 팔로우 중인지 여부도 함께 반환합니다.
                    다른 사용자 프로필 화면 진입 시 사용하는 API입니다.
                    """
    )
    @GetMapping("/{appUserId}")
    public ResponseEntity<ApiResponse<ProfileResponse>> getPublicProfile(
            @AuthenticationPrincipal String userId,
            @PathVariable Long appUserId
    ) {
        return ApiResponses.ok(profileQueryService.getPublicProfile(userId, appUserId));
    }

    @Operation(
            summary = "사용자 팔로우",
            description = """
                    현재 로그인한 사용자가 지정한 사용자를 팔로우합니다.

                    자기 자신은 팔로우할 수 없으며,
                    이미 팔로우 중인 경우에는 중복 생성하지 않고 현재 상태를 반환합니다.
                    """
    )
    @PostMapping("/{appUserId}/follow")
    public ResponseEntity<ApiResponse<FollowStatusResponse>> follow(
            @AuthenticationPrincipal String userId,
            @PathVariable Long appUserId
    ) {
        return ApiResponses.ok(followService.follow(userId, appUserId));
    }

    @Operation(
            summary = "사용자 언팔로우",
            description = """
                    현재 로그인한 사용자가 지정한 사용자를 언팔로우합니다.

                    언팔로우 후에는 최신 팔로워 수와 팔로잉 수가 함께 반환됩니다.
                    """
    )
    @DeleteMapping("/{appUserId}/follow")
    public ResponseEntity<ApiResponse<FollowStatusResponse>> unfollow(
            @AuthenticationPrincipal String userId,
            @PathVariable Long appUserId
    ) {
        return ApiResponses.ok(followService.unfollow(userId, appUserId));
    }
}
