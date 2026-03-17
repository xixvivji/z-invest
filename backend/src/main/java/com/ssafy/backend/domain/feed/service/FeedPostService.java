package com.ssafy.backend.domain.feed.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.feed.dto.FeedPostCreateRequest;
import com.ssafy.backend.domain.feed.dto.FeedPostResponse;
import com.ssafy.backend.domain.feed.dto.FeedTabType;
import com.ssafy.backend.domain.feed.entity.FeedPost;
import com.ssafy.backend.domain.feed.repository.FeedPostLikeRepository;
import com.ssafy.backend.domain.feed.repository.FeedPostRepository;
import com.ssafy.backend.domain.profile.entity.UserFollow;
import com.ssafy.backend.domain.profile.repository.UserFollowRepository;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class FeedPostService {
    private static final int FEED_LIMIT = 20;

    private final FeedPostRepository feedPostRepository;
    private final FeedPostLikeRepository feedPostLikeRepository;
    private final UserFollowRepository userFollowRepository;
    private final AppUserResolver appUserResolver;

    @Transactional(readOnly = true)
    public List<FeedPostResponse> getFeeds(String userId, FeedTabType tab) {
        AppUser appUser = appUserResolver.resolve(userId);
        PageRequest pageable = PageRequest.of(0, FEED_LIMIT);
        List<FeedPost> posts;

        if (tab == FeedTabType.OFFICIAL) {
            posts = feedPostRepository.findAllByOfficialTrueOrderByCreatedAtDesc(pageable);
        } else if (tab == FeedTabType.FOLLOWING) {
            List<AppUser> followees = userFollowRepository.findAllByFollower(appUser).stream()
                    .map(UserFollow::getFollowee)
                    .toList();
            posts = followees.isEmpty()
                    ? List.of()
                    : feedPostRepository.findAllByAppUserInOrderByCreatedAtDesc(followees, pageable);
        } else {
            posts = feedPostRepository.findAllByOrderByCreatedAtDesc(pageable);
        }

        return toResponses(appUser, posts);
    }

    @Transactional(readOnly = true)
    public List<FeedPostResponse> searchFeeds(String userId, String keyword, boolean officialOnly) {
        AppUser appUser = appUserResolver.resolve(userId);
        String normalizedKeyword = keyword == null ? "" : keyword.trim();
        List<FeedPost> posts = feedPostRepository.search(normalizedKeyword, officialOnly, PageRequest.of(0, FEED_LIMIT));
        return toResponses(appUser, posts);
    }

    @Transactional
    public FeedPostResponse createFeed(String userId, FeedPostCreateRequest request) {
        AppUser appUser = appUserResolver.resolve(userId);
        FeedPost feedPost = feedPostRepository.save(
                FeedPost.builder()
                        .appUser(appUser)
                        .title(request.getTitle().trim())
                        .content(request.getContent().trim())
                        .thumbnailUrl(blankToNull(request.getThumbnailUrl()))
                        .videoUrl(blankToNull(request.getVideoUrl()))
                        .stockCodes(joinStockCodes(request.getStockCodes()))
                        .official(Boolean.TRUE.equals(request.getOfficial()))
                        .build()
        );
        return FeedPostResponse.from(feedPost, false);
    }

    private List<FeedPostResponse> toResponses(AppUser appUser, List<FeedPost> posts) {
        Set<Long> likedFeedIds = posts.isEmpty()
                ? Set.of()
                : new HashSet<>(feedPostLikeRepository.findLikedFeedIdsByAppUserAndFeedPosts(appUser, posts));

        return posts.stream()
                .map(feedPost -> FeedPostResponse.from(feedPost, likedFeedIds.contains(feedPost.getId())))
                .toList();
    }

    private String blankToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    private String joinStockCodes(List<String> stockCodes) {
        if (stockCodes == null || stockCodes.isEmpty()) {
            return null;
        }
        return stockCodes.stream()
                .map(String::trim)
                .filter(StringUtils::hasText)
                .distinct()
                .reduce((left, right) -> left + "," + right)
                .orElse(null);
    }
}
