package com.ssafy.backend.domain.feed.dto;

import com.ssafy.backend.domain.feed.entity.FeedPost;
import java.util.Arrays;
import java.util.List;
import lombok.Builder;
import lombok.Getter;
import org.springframework.util.StringUtils;

@Getter
@Builder
public class FeedPostResponse {
    private Long feedId;
    private Long userId;
    private String authorName;
    private String title;
    private String content;
    private String thumbnailUrl;
    private String videoUrl;
    private List<String> stockCodes;
    private boolean official;
    private long likeCount;
    private long commentCount;
    private boolean likedByMe;
    private String createdAt;

    public static FeedPostResponse from(FeedPost feedPost, boolean likedByMe) {
        return FeedPostResponse.builder()
                .feedId(feedPost.getId())
                .userId(feedPost.getAppUser().getId())
                .authorName(feedPost.getAppUser().getName())
                .title(feedPost.getTitle())
                .content(feedPost.getContent())
                .thumbnailUrl(feedPost.getThumbnailUrl())
                .videoUrl(feedPost.getVideoUrl())
                .stockCodes(splitStockCodes(feedPost.getStockCodes()))
                .official(feedPost.isOfficial())
                .likeCount(feedPost.getLikeCount())
                .commentCount(feedPost.getCommentCount())
                .likedByMe(likedByMe)
                .createdAt(feedPost.getCreatedAt().toString())
                .build();
    }

    private static List<String> splitStockCodes(String stockCodes) {
        if (!StringUtils.hasText(stockCodes)) {
            return List.of();
        }
        return Arrays.stream(stockCodes.split(","))
                .map(String::trim)
                .filter(StringUtils::hasText)
                .toList();
    }
}
