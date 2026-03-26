package com.ssafy.backend.domain.profile.dto;

import java.time.LocalDateTime;
import lombok.Builder;

@Builder
public record ProfileResponse(
        Long appUserId,
        String email,
        String name,
        String provider,
        String profileImageUrl,
        String userKey,
        String userId,
        String financeLinkStatus,
        LocalDateTime financeLinkedAt,
        int accountCount,
        int feedCount,
        int followerCount,
        int followingCount,
        boolean followedByMe,
        boolean profilePublic,
        ProfileAccountSummaryResponse primaryAccount,
        ProfileInvestmentAccountSummaryResponse investmentAccount,
        int feeDiscountCount
) {
}
