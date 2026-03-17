package com.ssafy.backend.domain.feed.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.feed.dto.FeedLikeStatusResponse;
import com.ssafy.backend.domain.feed.entity.FeedPost;
import com.ssafy.backend.domain.feed.entity.FeedPostLike;
import com.ssafy.backend.domain.feed.repository.FeedPostLikeRepository;
import com.ssafy.backend.domain.feed.repository.FeedPostRepository;
import com.ssafy.backend.global.exception.NotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class FeedLikeService {

    private final AppUserResolver appUserResolver;
    private final FeedPostRepository feedPostRepository;
    private final FeedPostLikeRepository feedPostLikeRepository;

    @Transactional
    public FeedLikeStatusResponse like(String userId, Long feedId) {
        AppUser appUser = appUserResolver.resolve(userId);
        FeedPost feedPost = getFeed(feedId);

        feedPostLikeRepository.findByFeedPostAndAppUser(feedPost, appUser)
                .orElseGet(() -> {
                    feedPost.setLikeCount(feedPost.getLikeCount() + 1);
                    return feedPostLikeRepository.save(FeedPostLike.builder()
                            .feedPost(feedPost)
                            .appUser(appUser)
                            .build());
                });

        return FeedLikeStatusResponse.builder()
                .feedId(feedPost.getId())
                .liked(true)
                .likeCount(feedPost.getLikeCount())
                .build();
    }

    @Transactional
    public FeedLikeStatusResponse unlike(String userId, Long feedId) {
        AppUser appUser = appUserResolver.resolve(userId);
        FeedPost feedPost = getFeed(feedId);

        feedPostLikeRepository.findByFeedPostAndAppUser(feedPost, appUser)
                .ifPresent(feedPostLike -> {
                    feedPostLikeRepository.delete(feedPostLike);
                    feedPost.setLikeCount(Math.max(0, feedPost.getLikeCount() - 1));
                });

        return FeedLikeStatusResponse.builder()
                .feedId(feedPost.getId())
                .liked(false)
                .likeCount(feedPost.getLikeCount())
                .build();
    }

    private FeedPost getFeed(Long feedId) {
        return feedPostRepository.findById(feedId)
                .orElseThrow(() -> new NotFoundException("피드를 찾을 수 없습니다."));
    }
}
