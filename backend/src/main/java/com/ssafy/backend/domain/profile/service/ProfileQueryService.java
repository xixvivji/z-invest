package com.ssafy.backend.domain.profile.service;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.entity.enums.AccountType;
import com.ssafy.backend.domain.account.repository.AccountRepository;
import com.ssafy.backend.domain.account.service.DemandDepositService;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.invest.account.entity.InvestmentAccount;
import com.ssafy.backend.domain.invest.account.repository.InvestmentAccountRepository;
import com.ssafy.backend.domain.member.entity.Member;
import com.ssafy.backend.domain.member.repository.MemberRepository;
import com.ssafy.backend.domain.profile.dto.FollowUserResponse;
import com.ssafy.backend.domain.profile.dto.ProfileAccountSummaryResponse;
import com.ssafy.backend.domain.profile.dto.ProfileInvestmentAccountSummaryResponse;
import com.ssafy.backend.domain.profile.dto.ProfileResponse;
import com.ssafy.backend.domain.profile.entity.UserFollow;
import com.ssafy.backend.domain.profile.repository.UserFollowRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformRepository;
import com.ssafy.backend.global.exception.NotFoundException;
import com.ssafy.backend.global.s3.S3Uploader;
import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class ProfileQueryService {

    private static final long PROFILE_IMAGE_PRESIGNED_EXPIRE_SECONDS = 86400L;

    private final AppUserRepository appUserRepository;
    private final MemberRepository memberRepository;
    private final AccountRepository accountRepository;
    private final DemandDepositService demandDepositService;
    private final ShortformRepository shortformRepository;
    private final UserFollowRepository userFollowRepository;
    private final AppUserResolver appUserResolver;
    private final InvestmentAccountRepository investmentAccountRepository;
    private final S3Uploader s3Uploader;

    @Transactional(readOnly = true)
    public ProfileResponse getMyProfile(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        return buildProfile(appUser, appUser);
    }

    @Transactional(readOnly = true)
    public ProfileResponse getPublicProfile(String viewerUserId, Long appUserId) {
        AppUser targetUser = getTargetUser(appUserId);
        return buildProfile(targetUser, resolveViewer(viewerUserId));
    }

    @Transactional(readOnly = true)
    public List<FollowUserResponse> getFollowers(String viewerUserId, Long appUserId) {
        AppUser targetUser = getTargetUser(appUserId);
        AppUser viewer = resolveViewer(viewerUserId);
        return userFollowRepository.findAllByFollowee(targetUser).stream()
                .map(UserFollow::getFollower)
                .map(user -> toFollowUserResponse(user, viewer))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FollowUserResponse> getFollowings(String viewerUserId, Long appUserId) {
        AppUser targetUser = getTargetUser(appUserId);
        AppUser viewer = resolveViewer(viewerUserId);
        return userFollowRepository.findAllByFollower(targetUser).stream()
                .map(UserFollow::getFollowee)
                .map(user -> toFollowUserResponse(user, viewer))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FollowUserResponse> searchUsers(String viewerUserId, String query) {
        String normalizedQuery = query == null ? "" : query.trim().toLowerCase();
        if (!StringUtils.hasText(normalizedQuery)) {
            return List.of();
        }

        AppUser viewer = resolveViewer(viewerUserId);
        Long viewerId = viewer != null ? viewer.getId() : null;
        Map<Long, FollowUserResponse> results = new LinkedHashMap<>();

        appUserRepository
                .findTop20ByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrderByIdDesc(
                        normalizedQuery,
                        normalizedQuery
                )
                .stream()
                .filter(candidate -> !candidate.getId().equals(viewerId))
                .map(candidate -> toFollowUserResponse(candidate, viewer))
                .filter(candidate -> matchesSearchQuery(candidate, normalizedQuery))
                .forEach(candidate -> results.put(candidate.appUserId(), candidate));

        memberRepository.findTop20ByUserIdContainingIgnoreCaseOrderByIdDesc(normalizedQuery).stream()
                .map(Member::getAppUser)
                .filter(candidate -> candidate != null && !candidate.getId().equals(viewerId))
                .map(candidate -> toFollowUserResponse(candidate, viewer))
                .filter(candidate -> matchesSearchQuery(candidate, normalizedQuery))
                .forEach(candidate -> results.put(candidate.appUserId(), candidate));

        return results.values().stream()
                .limit(20)
                .toList();
    }

    private ProfileResponse buildProfile(AppUser appUser, AppUser viewer) {
        Member member = memberRepository.findByAppUser(appUser).orElse(null);
        String userKey = member != null ? member.getUserKey() : null;

        ProfileAccountSummaryResponse primaryAccount = null;
        ProfileInvestmentAccountSummaryResponse investmentAccount = null;
        int accountCount = 0;
        if (userKey != null) {
            accountCount = accountRepository.findAllByUserKey(userKey).size();
            Account account = accountRepository.findByUserKeyAndAccountType(userKey, AccountType.PERSONAL).orElse(null);
            if (account != null) {
                primaryAccount = ProfileAccountSummaryResponse.builder()
                        .accountNo(account.getAccountNo())
                        .accountName(account.getAccountName())
                        .accountType(account.getAccountType().name())
                        .balance(extractBalanceSafe(userKey, account.getAccountNo()))
                        .build();
            }
        }

        InvestmentAccount linkedInvestmentAccount = investmentAccountRepository.findByAppUser(appUser).orElse(null);
        if (linkedInvestmentAccount != null) {
            investmentAccount = ProfileInvestmentAccountSummaryResponse.from(linkedInvestmentAccount);
        }

        String profileImageUrl = buildProfileImageUrl(appUser);

        return ProfileResponse.builder()
                .appUserId(appUser.getId())
                .email(appUser.getEmail())
                .name(appUser.getName())
                .provider(appUser.getProvider())
                .profileImageUrl(profileImageUrl)
                .userKey(member != null ? member.getUserKey() : null)
                .userId(member != null ? member.getUserId() : appUser.getEmail())
                .financeLinkStatus(member != null ? member.getFinanceLinkStatus() : null)
                .financeLinkedAt(member != null ? member.getFinanceLinkedAt() : null)
                .accountCount(accountCount)
                .feedCount((int) shortformRepository.countByUploaderId(appUser.getId()))
                .followerCount(userFollowRepository.countByFollowee(appUser))
                .followingCount(userFollowRepository.countByFollower(appUser))
                .followedByMe(viewer != null && userFollowRepository.existsByFollowerAndFollowee(viewer, appUser))
                .profilePublic(appUser.isProfilePublic())
                .primaryAccount(primaryAccount)
                .investmentAccount(investmentAccount)
                .feeDiscountCount(appUser.getFeeDiscountCount())
                .build();
    }

    private FollowUserResponse toFollowUserResponse(AppUser targetUser, AppUser viewer) {
        Member member = memberRepository.findByAppUser(targetUser).orElse(null);
        return FollowUserResponse.builder()
                .appUserId(targetUser.getId())
                .userId(member != null ? member.getUserId() : targetUser.getEmail())
                .name(targetUser.getName())
                .profileImageUrl(buildProfileImageUrl(targetUser))
                .followedByMe(viewer != null && userFollowRepository.existsByFollowerAndFollowee(viewer, targetUser))
                .build();
    }

    private boolean matchesSearchQuery(FollowUserResponse candidate, String query) {
        return candidate.name().toLowerCase().contains(query)
                || candidate.userId().toLowerCase().contains(query);
    }

    private String buildProfileImageUrl(AppUser appUser) {
        return appUser.getProfileImageKey() != null
                ? s3Uploader.generatePresignedGetUrl(appUser.getProfileImageKey(), PROFILE_IMAGE_PRESIGNED_EXPIRE_SECONDS)
                : null;
    }

    private AppUser getTargetUser(Long appUserId) {
        return appUserRepository.findById(appUserId)
                .orElseThrow(() -> new NotFoundException("User was not found."));
    }

    private AppUser resolveViewer(String viewerUserId) {
        try {
            return appUserResolver.resolve(viewerUserId);
        } catch (Exception ignored) {
            return null;
        }
    }

    private long extractBalanceSafe(String userKey, String accountNo) {
        try {
            Object rec = demandDepositService.getBalance(userKey, accountNo).get("REC");
            if (rec instanceof Map<?, ?> map) {
                Object balance = ((Map<String, Object>) map).get("accountBalance");
                if (balance != null) {
                    return Long.parseLong(balance.toString());
                }
            }
        } catch (Exception ignored) {
        }
        return 0L;
    }
}
