package com.ssafy.backend.domain.shortform.service;

import com.ssafy.backend.domain.shortform.dto.CursorPageResponse;
import com.ssafy.backend.domain.shortform.dto.ShortformProfileItemResponse;
import com.ssafy.backend.domain.shortform.entity.Shortform;
import com.ssafy.backend.domain.shortform.entity.enums.ShortformStatus;
import com.ssafy.backend.domain.shortform.repository.ShortformRepository;
import com.ssafy.backend.domain.shortform.support.ShortformUploadPolicy;
import com.ssafy.backend.global.s3.S3Uploader;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ShortformProfileService {

    private final ShortformRepository shortformRepository;
    private final S3Uploader s3Uploader;

    /**
     * 특정 유저가 업로드한 숏폼 썸네일 그리드 피드
     * 최신순(createdAt DESC), 커서 기반 페이지네이션
     */
    @Transactional(readOnly = true)
    public CursorPageResponse<ShortformProfileItemResponse> getProfileFeed(
            Long targetUserId, String cursor, int size
    ) {
        PageRequest pageable = PageRequest.of(0, size + 1);
        List<Shortform> results = cursor == null
                ? shortformRepository.findProfileFeedFirst(targetUserId, ShortformStatus.ACTIVE, pageable)
                : shortformRepository.findProfileFeedNext(targetUserId, ShortformStatus.ACTIVE, parseCursor(cursor), pageable);

        boolean hasMore = results.size() > size;
        List<Shortform> page = hasMore ? results.subList(0, size) : results;

        List<ShortformProfileItemResponse> items = page.stream()
                .map(this::toProfileItem)
                .toList();

        String nextCursor = hasMore
                ? String.valueOf(page.get(page.size() - 1).getCreatedAt().toEpochSecond(ZoneOffset.UTC))
                : null;

        return CursorPageResponse.<ShortformProfileItemResponse>builder()
                .items(items)
                .nextCursor(nextCursor)
                .hasMore(hasMore)
                .build();
    }

    private ShortformProfileItemResponse toProfileItem(Shortform s) {
        String thumbnailUrl = s3Uploader.generatePresignedGetUrl(
                s.getThumbnailKey(), ShortformUploadPolicy.PRESIGNED_GET_EXPIRE_SECONDS
        );
        return ShortformProfileItemResponse.builder()
                .shortformId(s.getId())
                .title(s.getTitle())
                .thumbnailUrl(thumbnailUrl)
                .likeCount(s.getLikeCount())
                .viewCount(s.getViewCount())
                .build();
    }

    private LocalDateTime parseCursor(String cursor) {
        return LocalDateTime.ofEpochSecond(Long.parseLong(cursor), 0, ZoneOffset.UTC);
    }
}
