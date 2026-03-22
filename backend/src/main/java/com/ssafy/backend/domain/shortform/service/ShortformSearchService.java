package com.ssafy.backend.domain.shortform.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.shortform.dto.CursorPageResponse;
import com.ssafy.backend.domain.shortform.dto.ShortformFeedItemResponse;
import com.ssafy.backend.domain.shortform.dto.StockTagResponse;
import com.ssafy.backend.domain.shortform.dto.UploaderInfoResponse;
import com.ssafy.backend.domain.shortform.entity.Shortform;
import com.ssafy.backend.domain.shortform.entity.ShortformStock;
import com.ssafy.backend.domain.shortform.entity.enums.SearchSortType;
import com.ssafy.backend.domain.shortform.entity.enums.ShortformStatus;
import com.ssafy.backend.domain.shortform.repository.ShortformLikeRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformStockRepository;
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
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ShortformSearchService {

    private final ShortformRepository shortformRepository;
    private final ShortformStockRepository shortformStockRepository;
    private final ShortformLikeRepository shortformLikeRepository;
    private final AppUserRepository appUserRepository;
    private final S3Uploader s3Uploader;

    /**
     * 종목명 기반 숏폼 검색
     * - POPULAR: likeCount DESC, createdAt DESC
     * - LATEST:  createdAt DESC
     */
    @Transactional(readOnly = true)
    public CursorPageResponse<ShortformFeedItemResponse> search(
            String userId, String keyword, SearchSortType sort, String cursor, int size
    ) {
        Long userIdLong = Long.valueOf(userId);
        PageRequest pageable = PageRequest.of(0, size + 1);
        List<Shortform> results;

        if (sort == SearchSortType.LATEST) {
            results = cursor == null
                    ? shortformRepository.searchByStockNameLatestFirst(ShortformStatus.ACTIVE, keyword, pageable)
                    : shortformRepository.searchByStockNameLatestNext(ShortformStatus.ACTIVE, keyword, parseCreatedAtCursor(cursor), pageable);
        } else {
            if (cursor == null) {
                results = shortformRepository.searchByStockNamePopularFirst(ShortformStatus.ACTIVE, keyword, pageable);
            } else {
                long[] parts = parsePopularCursor(cursor);
                results = shortformRepository.searchByStockNamePopularNext(ShortformStatus.ACTIVE, keyword, parts[0], epochToLocalDateTime(parts[1]), pageable);
            }
        }

        return buildPage(userIdLong, results, size, sort);
    }

    // ── 공통 빌더 ─────────────────────────────────────────────────────────────

    private CursorPageResponse<ShortformFeedItemResponse> buildPage(
            Long userId, List<Shortform> results, int size, SearchSortType sort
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

        String nextCursor = hasMore ? encodeCursor(page.get(page.size() - 1), sort) : null;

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
                .stockTags(tags)
                .likeCount(s.getLikeCount())
                .viewCount(s.getViewCount())
                .isLiked(likedSet.contains(s.getId()))
                .uploaderInfo(uploader != null ? UploaderInfoResponse.from(uploader, uploaderProfileImageUrl, false) : null)
                .build();
    }

    // ── 커서 인코딩/디코딩 ────────────────────────────────────────────────────

    private String encodeCursor(Shortform s, SearchSortType sort) {
        long epochSec = s.getCreatedAt().toEpochSecond(ZoneOffset.UTC);
        if (sort == SearchSortType.POPULAR) {
            return s.getLikeCount() + "_" + epochSec;
        }
        return String.valueOf(epochSec);
    }

    private LocalDateTime parseCreatedAtCursor(String cursor) {
        return epochToLocalDateTime(Long.parseLong(cursor));
    }

    private long[] parsePopularCursor(String cursor) {
        String[] parts = cursor.split("_");
        return new long[]{Long.parseLong(parts[0]), Long.parseLong(parts[1])};
    }

    private LocalDateTime epochToLocalDateTime(long epochSec) {
        return LocalDateTime.ofEpochSecond(epochSec, 0, ZoneOffset.UTC);
    }
}
