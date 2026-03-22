package com.ssafy.backend.domain.shortform.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.shortform.dto.CursorPageResponse;
import com.ssafy.backend.domain.shortform.dto.ShortformFeedItemResponse;
import com.ssafy.backend.domain.shortform.dto.StockTagResponse;
import com.ssafy.backend.domain.shortform.dto.UploaderInfoResponse;
import com.ssafy.backend.domain.shortform.entity.Shortform;
import com.ssafy.backend.domain.shortform.entity.ShortformSttResult;
import com.ssafy.backend.domain.shortform.entity.ShortformStock;
import com.ssafy.backend.domain.shortform.entity.enums.FeedType;
import com.ssafy.backend.domain.shortform.entity.enums.ShortformStatus;
import com.ssafy.backend.domain.shortform.repository.ShortformLikeRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformScoreProjection;
import com.ssafy.backend.domain.shortform.repository.ShortformSttResultRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformStockRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformUserFollowRepository;
import com.ssafy.backend.domain.shortform.support.ShortformUploadPolicy;
import com.ssafy.backend.global.s3.S3Uploader;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ShortformFeedService {

    private final ShortformRepository shortformRepository;
    private final ShortformStockRepository shortformStockRepository;
    private final ShortformLikeRepository shortformLikeRepository;
    private final ShortformUserFollowRepository userFollowRepository;
    private final AppUserRepository appUserRepository;
    private final ShortformSttResultRepository sttResultRepository;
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
        return getPersonalizedFeed(userId, cursor, size);
    }

    private CursorPageResponse<ShortformFeedItemResponse> getColdStartFeed(Long userId, String cursor, int size) {
        PageRequest pageable = PageRequest.of(0, size + 1);
        List<Shortform> results;

        if (cursor == null) {
            results = shortformRepository.findColdStartFeedFirst(ShortformStatus.ACTIVE, pageable);
        } else {
            long[] parts = parseRecommendCursor(cursor);
            results = shortformRepository.findColdStartFeedFirstNext(ShortformStatus.ACTIVE, parts[0], epochToLocalDateTime(parts[1]), pageable);
        }

        return buildPage(userId, results, size, this::recommendCursor);
    }

    private CursorPageResponse<ShortformFeedItemResponse> getColdStartFeedWithExclude(Long userId, List<String> likedIds, String cursor, int size) {
        PageRequest pageable = PageRequest.of(0, size + 1);
        List<Shortform> results;

        if (cursor == null) {
            results = shortformRepository.findColdStartFeedWithExcludeFirst(ShortformStatus.ACTIVE, likedIds, pageable);
        } else {
            long[] parts = parseRecommendCursor(cursor);
            results = shortformRepository.findColdStartFeedWithExcludeNext(ShortformStatus.ACTIVE, likedIds, parts[0], epochToLocalDateTime(parts[1]), pageable);
        }

        return buildPage(userId, results, size, this::recommendCursor);
    }

    /**
     * 개인화 추천 피드 (S14P21C101-335)
     * 알고리즘: UserTagWeight.weight 합산 → 스코어 높은 순 → likeCount → createdAt
     * 콜드스타트 전환 조건: 좋아요 수 < 3 → getColdStartFeed() 로 분기
     */
    protected CursorPageResponse<ShortformFeedItemResponse> getPersonalizedFeed(Long userId, String cursor, int size) {
        List<String> likedIds = shortformLikeRepository.findShortformIdsByUserId(userId);
        int limit = size + 1;

        List<ShortformScoreProjection> scored;
        if (cursor == null) {
            scored = likedIds.isEmpty()
                    ? shortformRepository.findPersonalizedFeedFirst(userId, limit)
                    : shortformRepository.findPersonalizedFeedWithExcludeFirst(userId, likedIds, limit);
        } else {
            long[] parts = parsePersonalizedCursor(cursor);
            scored = likedIds.isEmpty()
                    ? shortformRepository.findPersonalizedFeedNext(userId, parts[0], parts[1], epochToLocalDateTime(parts[2]), limit)
                    : shortformRepository.findPersonalizedFeedWithExcludeNext(userId, likedIds, parts[0], parts[1], epochToLocalDateTime(parts[2]), limit);
        }

        boolean hasMore = scored.size() > size;
        List<ShortformScoreProjection> page = hasMore ? scored.subList(0, size) : scored;

        // 스코어 맵 보존 후 순서 유지하여 엔티티 조회
        Map<String, Long> scoreMap = page.stream()
                .collect(Collectors.toMap(ShortformScoreProjection::getId, ShortformScoreProjection::getScore));
        List<String> orderedIds = page.stream().map(ShortformScoreProjection::getId).toList();
        Map<String, Shortform> shortformMap = shortformRepository.findAllById(orderedIds)
                .stream().collect(Collectors.toMap(Shortform::getId, s -> s));
        List<Shortform> orderedShortforms = orderedIds.stream()
                .map(shortformMap::get).filter(Objects::nonNull).toList();

        Set<Long> uploaderIds = orderedShortforms.stream().map(Shortform::getUploaderId).collect(Collectors.toSet());
        Set<String> likedSet  = Set.copyOf(likedIds);
        Set<Long> followedUploaderIds = Set.copyOf(userFollowRepository.findFolloweeIdsByFollowerId(userId));

        Map<String, List<ShortformStock>> stockMap = shortformStockRepository.findByShortformIdIn(orderedIds)
                .stream().collect(Collectors.groupingBy(ShortformStock::getShortformId));
        Map<Long, AppUser> uploaderMap = appUserRepository.findAllById(uploaderIds)
                .stream().collect(Collectors.toMap(AppUser::getId, u -> u));
        Map<String, ShortformSttResult> sttMap = sttResultRepository.findAllByShortformIdIn(orderedIds)
                .stream().collect(Collectors.toMap(ShortformSttResult::getShortformId, r -> r));

        List<ShortformFeedItemResponse> items = orderedShortforms.stream()
                .map(s -> toFeedItem(s, stockMap, uploaderMap, likedSet, sttMap, followedUploaderIds))
                .toList();

        String nextCursor = null;
        if (hasMore) {
            Shortform last = orderedShortforms.get(orderedShortforms.size() - 1);
            long lastScore = scoreMap.getOrDefault(last.getId(), 0L);
            nextCursor = personalizedCursor(lastScore, last);
        }

        return CursorPageResponse.<ShortformFeedItemResponse>builder()
                .items(items)
                .nextCursor(nextCursor)
                .hasMore(hasMore)
                .build();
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
        Set<Long> followedUploaderIds = Set.copyOf(userFollowRepository.findFolloweeIdsByFollowerId(userId));

        Map<String, List<ShortformStock>> stockMap = shortformStockRepository.findByShortformIdIn(ids)
                .stream().collect(Collectors.groupingBy(ShortformStock::getShortformId));

        Map<Long, AppUser> uploaderMap = appUserRepository.findAllById(uploaderIds)
                .stream().collect(Collectors.toMap(AppUser::getId, u -> u));

        Map<String, ShortformSttResult> sttMap = sttResultRepository.findAllByShortformIdIn(ids)
                .stream().collect(Collectors.toMap(ShortformSttResult::getShortformId, r -> r));

        List<ShortformFeedItemResponse> items = page.stream()
                .map(s -> toFeedItem(s, stockMap, uploaderMap, likedSet, sttMap, followedUploaderIds))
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
            Set<String> likedSet,
            Map<String, ShortformSttResult> sttMap,
            Set<Long> followedUploaderIds
    ) {
        String videoUrl = s3Uploader.generatePresignedGetUrl(s.getVideoKey(), ShortformUploadPolicy.PRESIGNED_GET_EXPIRE_SECONDS);
        String thumbnailUrl = s3Uploader.generatePresignedGetUrl(s.getThumbnailKey(), ShortformUploadPolicy.PRESIGNED_GET_EXPIRE_SECONDS);

        List<StockTagResponse> tags = stockMap.getOrDefault(s.getId(), List.of())
                .stream().map(StockTagResponse::from).toList();

        AppUser uploader = uploaderMap.get(s.getUploaderId());
        ShortformSttResult stt = sttMap.get(s.getId());

        String uploaderProfileImageUrl = null;
        if (uploader != null && uploader.getProfileImageKey() != null) {
            uploaderProfileImageUrl = s3Uploader.generatePresignedGetUrl(
                    uploader.getProfileImageKey(), ShortformUploadPolicy.PRESIGNED_GET_EXPIRE_SECONDS);
        }

        return ShortformFeedItemResponse.builder()
                .shortformId(s.getId())
                .videoUrl(videoUrl)
                .thumbnailUrl(thumbnailUrl)
                .title(s.getTitle())
                .aiSummary(s.getAiSummary())
                .sttSummary1(stt != null ? stt.getSummary1() : null)
                .sttSummary2(stt != null ? stt.getSummary2() : null)
                .sttSummary3(stt != null ? stt.getSummary3() : null)
                .sttStatus(stt != null ? stt.getStatus().name() : null)
                .stockTags(tags)
                .likeCount(s.getLikeCount())
                .viewCount(s.getViewCount())
                .isLiked(likedSet.contains(s.getId()))
                .uploaderInfo(
                        uploader != null
                                ? UploaderInfoResponse.from(
                                uploader,
                                uploaderProfileImageUrl,
                                followedUploaderIds.contains(uploader.getId())
                        )
                                : null
                )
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
        return String.valueOf(s.getCreatedAt().toEpochSecond(ZoneOffset.UTC));
    }

    private String recommendCursor(Shortform s) {
        long epochSec = s.getCreatedAt().toEpochSecond(ZoneOffset.UTC);
        return s.getLikeCount() + "_" + epochSec;
    }

    /** 개인화 추천 커서: "{score}_{likeCount}_{epochSec}" */
    private String personalizedCursor(long score, Shortform s) {
        long epochSec = s.getCreatedAt().toEpochSecond(ZoneOffset.UTC);
        return score + "_" + s.getLikeCount() + "_" + epochSec;
    }

    private LocalDateTime parseCreatedAtCursor(String cursor) {
        return epochToLocalDateTime(Long.parseLong(cursor));
    }

    private long[] parseRecommendCursor(String cursor) {
        String[] parts = cursor.split("_");
        return new long[]{Long.parseLong(parts[0]), Long.parseLong(parts[1])};
    }

    /** 개인화 커서 파싱: [score, likeCount, epochSec] */
    private long[] parsePersonalizedCursor(String cursor) {
        String[] parts = cursor.split("_");
        return new long[]{Long.parseLong(parts[0]), Long.parseLong(parts[1]), Long.parseLong(parts[2])};
    }

    private LocalDateTime epochToLocalDateTime(long epochSec) {
        return LocalDateTime.ofEpochSecond(epochSec, 0, ZoneOffset.UTC);
    }
}
