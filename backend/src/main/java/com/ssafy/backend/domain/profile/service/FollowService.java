package com.ssafy.backend.domain.profile.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.profile.dto.FollowStatusResponse;
import com.ssafy.backend.domain.profile.entity.UserFollow;
import com.ssafy.backend.domain.profile.repository.UserFollowRepository;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.exception.NotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class FollowService {

    private final AppUserResolver appUserResolver;
    private final AppUserRepository appUserRepository;
    private final UserFollowRepository userFollowRepository;

    @Transactional
    public FollowStatusResponse follow(String userId, Long targetAppUserId) {
        AppUser follower = appUserResolver.resolve(userId);
        AppUser followee = getTargetUser(targetAppUserId);

        if (follower.getId().equals(followee.getId())) {
            throw BusinessException.of(ErrorCode.INVALID_INPUT_VALUE, "자기 자신은 팔로우할 수 없습니다.");
        }

        userFollowRepository.findByFollowerAndFollowee(follower, followee)
                .orElseGet(() -> userFollowRepository.save(UserFollow.builder()
                        .follower(follower)
                        .followee(followee)
                        .build()));

        return buildResponse(followee, true);
    }

    @Transactional
    public FollowStatusResponse unfollow(String userId, Long targetAppUserId) {
        AppUser follower = appUserResolver.resolve(userId);
        AppUser followee = getTargetUser(targetAppUserId);

        userFollowRepository.findByFollowerAndFollowee(follower, followee)
                .ifPresent(userFollowRepository::delete);

        return buildResponse(followee, false);
    }

    private AppUser getTargetUser(Long targetAppUserId) {
        return appUserRepository.findById(targetAppUserId)
                .orElseThrow(() -> new NotFoundException("대상 사용자를 찾을 수 없습니다."));
    }

    private FollowStatusResponse buildResponse(AppUser targetUser, boolean following) {
        return FollowStatusResponse.builder()
                .targetAppUserId(targetUser.getId())
                .following(following)
                .followerCount(userFollowRepository.countByFollowee(targetUser))
                .followingCount(userFollowRepository.countByFollower(targetUser))
                .build();
    }
}
