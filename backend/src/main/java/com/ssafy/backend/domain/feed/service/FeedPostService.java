package com.ssafy.backend.domain.feed.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.feed.dto.FeedPostCreateRequest;
import com.ssafy.backend.domain.feed.dto.FeedPostResponse;
import com.ssafy.backend.domain.feed.entity.FeedPost;
import com.ssafy.backend.domain.feed.repository.FeedPostRepository;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.exception.NotFoundException;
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
    private final AppUserRepository appUserRepository;

    @Transactional(readOnly = true)
    public List<FeedPostResponse> getFeeds() {
        return feedPostRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, FEED_LIMIT))
                .stream()
                .map(FeedPostResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FeedPostResponse> searchFeeds(String keyword) {
        String normalizedKeyword = keyword == null ? "" : keyword.trim();
        return feedPostRepository.search(normalizedKeyword, PageRequest.of(0, FEED_LIMIT))
                .stream()
                .map(FeedPostResponse::from)
                .toList();
    }

    @Transactional
    public FeedPostResponse createFeed(String userId, FeedPostCreateRequest request) {
        AppUser appUser = getUser(userId);
        FeedPost feedPost = feedPostRepository.save(FeedPost.builder()
                .appUser(appUser)
                .title(request.getTitle().trim())
                .content(request.getContent().trim())
                .thumbnailUrl(blankToNull(request.getThumbnailUrl()))
                .videoUrl(blankToNull(request.getVideoUrl()))
                .stockCodes(joinStockCodes(request.getStockCodes()))
                .build());
        return FeedPostResponse.from(feedPost);
    }

    private AppUser getUser(String userId) {
        if (!StringUtils.hasText(userId)) {
            throw BusinessException.of(ErrorCode.UNAUTHORIZED, "Authenticated user is required.");
        }
        try {
            return appUserRepository.findById(Long.valueOf(userId))
                    .orElseThrow(() -> new NotFoundException("User not found."));
        } catch (NumberFormatException exception) {
            throw BusinessException.of(ErrorCode.UNAUTHORIZED, "Authenticated user is invalid.");
        }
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
