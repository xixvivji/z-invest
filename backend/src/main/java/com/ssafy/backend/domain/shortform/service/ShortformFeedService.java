package com.ssafy.backend.domain.shortform.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.shortform.dto.CursorPageResponse;
import com.ssafy.backend.domain.shortform.dto.ShortformFeedItemResponse;
import com.ssafy.backend.domain.shortform.dto.StockTagResponse;
import com.ssafy.backend.domain.shortform.dto.UploaderInfoResponse;
import com.ssafy.backend.domain.shortform.entity.Shortform;
import com.ssafy.backend.domain.shortform.entity.ShortformStock;
import com.ssafy.backend.domain.shortform.entity.enums.FeedType;
import com.ssafy.backend.domain.shortform.entity.enums.ShortformStatus;
import com.ssafy.backend.domain.shortform.repository.ShortformLikeRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformStockRepository;
import com.ssafy.backend.domain.shortform.repository.UserFollowRepository;
import com.ssafy.backend.domain.shortform.support.ShortformUploadPolicy;
import com.ssafy.backend.global.s3.S3Uploader;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ShortformFeedService {

    private final ShortformRepository shortformRepository;
    private final ShortformStockRepository shortformStockRepository;
    private final ShortformLikeRepository shortformLikeRepository;
    private final UserFollowRepository userFollowRepository;
    private final AppUserRepository appUserRepository;
    private final S3Uploader s3Uploader;

    @Transactional(readOnly = true)
    public CursorPageResponse<ShortformFeedItemResponse> getFeed(
            String userId, FeedType type, String cursor, int size
    ) {
        Long userIdLong = Long.valueOf(userId);

        return switch (type) {
            case RECOMMEND -> getRecommendFeed(userIdLong, cursor, size);
            case FOLLOWING -> getFollowingFeed(userIdLong, cursor, size);
            case OFFICIAL  -> getOfficialFeed(userIdLong, cursor, size);
        };
    }

    // ── OFFICIAL ─────────────────────────────────────────────────────────────

    private CursorPageResponse<ShortformFeedItemResponse> getOfficialFeed(Long userId, String cursor, int size) {
        PageRequest pageable = PageRequest.of(0, size + 1);
        List<Shortform> results = cursor == null
                ? shortformRepository.findOfficialFeedFirst(ShortformStatus.ACTIVE, pageable)
                : shortformRepository.findOfficialFeedNext(ShortformStatus.ACTIVE, parseCreatedAtCursor(cursor), pageable);

        return buildPage(userId, results, size, this::createdAtCursor);
    }

    // ── FOLLOWING ─────────────────────────────────────────────────────────────

    private CursorPageResponse<ShortformFeedItemResponse> getFollowingFeed(Long userId, String cursor, int size) {
        List<Long> followeeIds = userFollowRepository.findFolloweeIdsByFollowerId(userId);
        if (followeeIds.isEmpty()) {
            return emptyPage();
        }

        PageRequest pageable = PageRequest.of(0, size + 1);
        List<Shortform> results = cursor == null
                ? shortformRepository.findFollowingFeedFirst(ShortformStatus.ACTIVE, followeeIds, pageable)
                : shortformRepository.findFollowingFeedNext(ShortformStatus.ACTIVE, followeeIds, parseCreatedAtCursor(cursor), pageable);

        return buildPage(userId, results, size, this::createdAtCursor);
    }

    // ── RECOMMEND ─────────────────────────────────────────────────────────────

    private CursorPageResponse<ShortformFeedItemResponse> getRecommendFeed(Long userId, String cursor, int size) {
        long likedCount = shortformLikeRepository.countByUserId(userId);

        if (likedCount < 3) {
            return getColdStartFeed(userId, cursor, size);
        }
        // TODO: S14P21C101-335 - 태그 가중치 기반 개인화 추천으로 교체
        return getPersonalizedFeed(userId, cursor, size);
    }

    private CursorPageResponse<ShortformFeedItemResponse> getColdStartFeed(Long userId, String cursor, int size) {
        PageRequest pageable = PageRequest.of(0, size + 1);
        List<Shortform> results;

        if (cursor == null) {
            results = shortformRepository.findColdStartFeedFirst(ShortformStatus.ACTIVE, userId, pageable);
        } else {
            long[] parts = parseRecommendCursor(cursor);
            results = shortformRepository.findColdStartFeedFirstNext(ShortformStatus.ACTIVE, userId, parts[0], epochToLocalDateTime(parts[1]), pageable);
        }

        return buildPage(userId, results, size, this::recommendCursor);
    }

    private CursorPageResponse<ShortformFeedItemResponse> getColdStartFeedWithExclude(Long userId, List<String> likedIds, String cursor, int size) {
        PageRequest pageable = PageRequest.of(0, size + 1);
        List<Shortform> results;

        if (cursor == null) {
            results = shortformRepository.findColdStartFeedWithExcludeFirst(ShortformStatus.ACTIVE, userId, likedIds, pageable);
        } else {
            long[] parts = parseRecommendCursor(cursor);
            results = shortformRepository.findColdStartFeedWithExcludeNext(ShortformStatus.ACTIVE, userId, likedIds, parts[0], epochToLocalDateTime(parts[1]), pageable);
        }

        return buildPage(userId, results, size, this::recommendCursor);
    }

    protected CursorPageResponse<ShortformFeedItemResponse> getPersonalizedFeed(Long userId, String cursor, int size) {
        // TODO: S14P21C101-335 - UserTagWeight 기반 개인화 추천 구현
        // 현재는 좋아요한 항목 제외 콜드스타트로 폴백
        List<String> likedIds = shortformLikeRepository.findShortformIdsByUserId(userId);
        if (likedIds.isEmpty()) {
            return getColdStartFeed(userId, cursor, size);
        }
        return getColdStartFeedWithExclude(userId, likedIds, cursor, size);
    }

    // ── 공통 빌더 ─────────────────────────────────────────────────────────────

    private CursorPageResponse<ShortformFeedItemResponse> buildPage(
            Long userId, List<Shortform> results, int size,
            java.util.function.Function<Shortform, String> cursorExtractor
    ) {
        boolean hasMore = results.size() > size;
        List<Shortform> page = hasMore ? results.subList(0, size) : results;

        List<String> ids = page.stream().map(Shortform::getId).toList();
        Set<Long> uploaderIds = page.stream().map(Shortform::getUploaderId).collect(Collectors.toSet());
        Set<String> likedSet = Set.copyOf(shortformLikeRepository.findShortformIdsByUserId(userId));

        Map<String, List<ShortformStock>> stockMap = shortformStockRepository.findByShortformIdIn(ids)
                .stream().collect(Collectors.groupingBy(ShortformStock::getShortformId));

        Map<Long, AppUser> uploaderMap = appUserRepository.findAllById(uploaderIds)
                .stream().collect(Collectors.toMap(AppUser::getId, u -> u));

        List<ShortformFeedItemResponse> items = page.stream()
                .map(s -> toFeedItem(s, stockMap, uploaderMap, likedSet))
                .toList();

        String nextCursor = hasMore ? cursorExtractor.apply(page.get(page.size() - 1)) : null;
        return CursorPageResponse.<ShortformFeedItemResponse>builder()
                .items(items)
                .nextCursor(nextCursor)
                .hasMore(hasMore)
                .build();
    }

    private ShortformFeedItemResponse toFeedItem(
            Shortform s,
            Map<String, List<ShortformStock>> stockMap,
            Map<Long, AppUser> uploaderMap,
            Set<String> likedSet
    ) {
        String videoUrl = s3Uploader.generatePresignedGetUrl(s.getVideoKey(), ShortformUploadPolicy.PRESIGNED_GET_EXPIRE_SECONDS);
        String thumbnailUrl = s3Uploader.generatePresignedGetUrl(s.getThumbnailKey(), ShortformUploadPolicy.PRESIGNED_GET_EXPIRE_SECONDS);

        List<StockTagResponse> tags = stockMap.getOrDefault(s.getId(), List.of())
                .stream().map(StockTagResponse::from).toList();

        AppUser uploader = uploaderMap.get(s.getUploaderId());

        return ShortformFeedItemResponse.builder()
                .shortformId(s.getId())
                .videoUrl(videoUrl)
                .thumbnailUrl(thumbnailUrl)
                .title(s.getTitle())
                .aiSummary(s.getAiSummary())
                .stockTags(tags)
                .likeCount(s.getLikeCount())
                .viewCount(s.getViewCount())
                .isLiked(likedSet.contains(s.getId()))
                .uploaderInfo(uploader != null ? UploaderInfoResponse.from(uploader) : null)
                .build();
    }

    private <T> CursorPageResponse<T> emptyPage() {
        return CursorPageResponse.<T>builder()
                .items(List.of())
                .nextCursor(null)
                .hasMore(false)
                .build();
    }

    // ── 커서 인코딩/디코딩 ────────────────────────────────────────────────────

    private String createdAtCursor(Shortform s) {
        return String.valueOf(s.getCreatedAt().toEpochSecond(java.time.ZoneOffset.UTC));
    }

    private String recommendCursor(Shortform s) {
        long epochSec = s.getCreatedAt().toEpochSecond(java.time.ZoneOffset.UTC);
        return s.getLikeCount() + "_" + epochSec;
    }

    private LocalDateTime parseCreatedAtCursor(String cursor) {
        long epochSec = Long.parseLong(cursor);
        return epochToLocalDateTime(epochSec);
    }

    private long[] parseRecommendCursor(String cursor) {
        String[] parts = cursor.split("_");
        return new long[]{Long.parseLong(parts[0]), Long.parseLong(parts[1])};
    }

    private LocalDateTime epochToLocalDateTime(long epochSec) {
        return LocalDateTime.ofEpochSecond(epochSec, 0, java.time.ZoneOffset.UTC);
    }
}
