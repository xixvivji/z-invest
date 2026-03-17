package com.ssafy.backend.domain.feed.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.feed.dto.FeedPostCreateRequest;
import com.ssafy.backend.domain.feed.dto.FeedPostResponse;
import com.ssafy.backend.domain.feed.dto.FeedTabType;
import com.ssafy.backend.domain.feed.entity.FeedPost;
import com.ssafy.backend.domain.feed.repository.FeedPostRepository;
import java.util.List;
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
    private final AppUserResolver appUserResolver;

    @Transactional(readOnly = true)
    public List<FeedPostResponse> getFeeds(String userId, FeedTabType tab) {
        PageRequest pageable = PageRequest.of(0, FEED_LIMIT);
        List<FeedPost> posts;

        if (tab == FeedTabType.OFFICIAL) {
            posts = feedPostRepository.findAllByOfficialTrueOrderByCreatedAtDesc(pageable);
        } else if (tab == FeedTabType.FOLLOWING) {
            AppUser appUser = appUserResolver.resolve(userId);
            posts = feedPostRepository.findAllByAppUserOrderByCreatedAtDesc(appUser, pageable);
        } else {
            posts = feedPostRepository.findAllByOrderByCreatedAtDesc(pageable);
        }

        return posts.stream()
                .map(FeedPostResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FeedPostResponse> searchFeeds(String keyword, boolean officialOnly) {
        String normalizedKeyword = keyword == null ? "" : keyword.trim();
        return feedPostRepository.search(normalizedKeyword, officialOnly, PageRequest.of(0, FEED_LIMIT))
                .stream()
                .map(FeedPostResponse::from)
                .toList();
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
        return FeedPostResponse.from(feedPost);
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
