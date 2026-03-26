package com.ssafy.backend.domain.profile.controller;

import com.ssafy.backend.domain.invest.holding.dto.HoldingResponse;
import com.ssafy.backend.domain.invest.holding.dto.PortfolioDashboardResponse;
import com.ssafy.backend.domain.invest.holding.dto.PortfolioSummaryResponse;
import com.ssafy.backend.domain.invest.holding.service.HoldingService;
import com.ssafy.backend.domain.profile.dto.FollowStatusResponse;
import com.ssafy.backend.domain.profile.dto.FollowUserResponse;
import com.ssafy.backend.domain.profile.dto.ProfileImagePresignRequest;
import com.ssafy.backend.domain.profile.dto.ProfileImagePresignResponse;
import com.ssafy.backend.domain.profile.dto.ProfileResponse;
import com.ssafy.backend.domain.profile.dto.ProfileUpdateRequest;
import com.ssafy.backend.domain.profile.service.FollowService;
import com.ssafy.backend.domain.profile.service.ProfileQueryService;
import com.ssafy.backend.domain.profile.service.ProfileUpdateService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Profile", description = "Profile, follow, and public portfolio APIs")
@RestController
@RequestMapping("/api/v1/profiles")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileQueryService profileQueryService;
    private final FollowService followService;
    private final ProfileUpdateService profileUpdateService;
    private final HoldingService holdingService;

    @Operation(summary = "Get my profile")
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<ProfileResponse>> getMyProfile(@AuthenticationPrincipal String userId) {
        return ApiResponses.ok(profileQueryService.getMyProfile(userId));
    }

    @Operation(summary = "Update my profile")
    @PutMapping("/me")
    public ResponseEntity<ApiResponse<Void>> updateMyProfile(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody ProfileUpdateRequest request
    ) {
        profileUpdateService.updateProfile(userId, request);
        return ApiResponses.ok(null);
    }

    @Operation(summary = "Get profile image presigned PUT URL")
    @PostMapping("/me/profile-image/presigned")
    public ResponseEntity<ApiResponse<ProfileImagePresignResponse>> getProfileImagePresignedUrl(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody ProfileImagePresignRequest request
    ) {
        return ApiResponses.ok(profileUpdateService.generateProfileImagePresignedUrl(userId, request));
    }

    @Operation(summary = "Get public profile")
    @GetMapping("/{appUserId}")
    public ResponseEntity<ApiResponse<ProfileResponse>> getPublicProfile(
            @AuthenticationPrincipal String userId,
            @PathVariable Long appUserId
    ) {
        return ApiResponses.ok(profileQueryService.getPublicProfile(userId, appUserId));
    }

    @Operation(summary = "Get followers")
    @GetMapping("/{appUserId}/followers")
    public ResponseEntity<ApiResponse<List<FollowUserResponse>>> getFollowers(
            @AuthenticationPrincipal String userId,
            @PathVariable Long appUserId
    ) {
        return ApiResponses.ok(profileQueryService.getFollowers(userId, appUserId));
    }

    @Operation(summary = "Get followings")
    @GetMapping("/{appUserId}/followings")
    public ResponseEntity<ApiResponse<List<FollowUserResponse>>> getFollowings(
            @AuthenticationPrincipal String userId,
            @PathVariable Long appUserId
    ) {
        return ApiResponses.ok(profileQueryService.getFollowings(userId, appUserId));
    }

    @Operation(summary = "Search users")
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<FollowUserResponse>>> searchUsers(
            @AuthenticationPrincipal String userId,
            @RequestParam String query
    ) {
        return ApiResponses.ok(profileQueryService.searchUsers(userId, query));
    }

    @Operation(summary = "Get public holdings")
    @GetMapping("/{appUserId}/holdings")
    public ResponseEntity<ApiResponse<List<HoldingResponse>>> getPublicHoldings(
            @PathVariable Long appUserId
    ) {
        return ApiResponses.ok(holdingService.getPublicHoldings(appUserId));
    }

    @Operation(summary = "Get public portfolio summary")
    @GetMapping("/{appUserId}/portfolio/summary")
    public ResponseEntity<ApiResponse<PortfolioSummaryResponse>> getPublicPortfolioSummary(
            @PathVariable Long appUserId
    ) {
        return ApiResponses.ok(holdingService.getPublicPortfolioSummary(appUserId));
    }

    @Operation(summary = "Get public portfolio dashboard")
    @GetMapping("/{appUserId}/portfolio/dashboard")
    public ResponseEntity<ApiResponse<PortfolioDashboardResponse>> getPublicPortfolioDashboard(
            @PathVariable Long appUserId
    ) {
        return ApiResponses.ok(holdingService.getPublicPortfolioDashboard(appUserId));
    }

    @Operation(summary = "Follow user")
    @PostMapping("/{appUserId}/follow")
    public ResponseEntity<ApiResponse<FollowStatusResponse>> follow(
            @AuthenticationPrincipal String userId,
            @PathVariable Long appUserId
    ) {
        return ApiResponses.ok(followService.follow(userId, appUserId));
    }

    @Operation(summary = "Unfollow user")
    @DeleteMapping("/{appUserId}/follow")
    public ResponseEntity<ApiResponse<FollowStatusResponse>> unfollow(
            @AuthenticationPrincipal String userId,
            @PathVariable Long appUserId
    ) {
        return ApiResponses.ok(followService.unfollow(userId, appUserId));
    }
}
