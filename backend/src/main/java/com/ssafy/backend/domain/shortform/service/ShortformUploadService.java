package com.ssafy.backend.domain.shortform.service;

import com.ssafy.backend.domain.shortform.dto.StockTagResponse;
import com.ssafy.backend.domain.shortform.dto.UploadConfirmRequest;
import com.ssafy.backend.domain.shortform.dto.UploadConfirmResponse;
import com.ssafy.backend.domain.shortform.dto.UploadInitRequest;
import com.ssafy.backend.domain.shortform.dto.UploadInitResponse;
import com.ssafy.backend.domain.shortform.entity.Shortform;
import com.ssafy.backend.domain.shortform.entity.ShortformStock;
import com.ssafy.backend.domain.shortform.entity.enums.ShortformStatus;
import com.ssafy.backend.domain.shortform.event.ShortformUploadedEvent;
import com.ssafy.backend.domain.shortform.repository.ShortformRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformStockRepository;
import com.ssafy.backend.domain.shortform.support.ShortformUploadPolicy;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.s3.S3Uploader;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ShortformUploadService {

    private final ShortformRepository shortformRepository;
    private final ShortformStockRepository shortformStockRepository;
    private final S3Uploader s3Uploader;
    private final ApplicationEventPublisher eventPublisher;

    /**
     * 숏폼 업로드 초기화: 파일 검증 후 Presigned PUT URL 발급
     * 1. 파일 형식 및 크기 검증
     * 2. UUID로 uploadId 생성
     * 3. S3 key 결정
     * 4. PENDING 상태의 Shortform 엔티티 저장
     * 5. Presigned PUT URL 반환
     */
    @Transactional
    public UploadInitResponse initUpload(String userId, UploadInitRequest request) {
        validateVideoFile(request.getVideoContentType(), request.getVideoSizeBytes());
        validateThumbnailFile(request.getThumbnailContentType(), request.getThumbnailSizeBytes());

        String uploadId = UUID.randomUUID().toString();
        String videoKey = ShortformUploadPolicy.videoKey(uploadId);
        String thumbnailKey = ShortformUploadPolicy.thumbnailKey(uploadId, request.getThumbnailContentType());

        String videoPresignedUrl = s3Uploader.generatePresignedPutUrl(videoKey, request.getVideoContentType(), ShortformUploadPolicy.PRESIGNED_PUT_EXPIRE_SECONDS);
        String thumbnailPresignedUrl = s3Uploader.generatePresignedPutUrl(thumbnailKey, request.getThumbnailContentType(), ShortformUploadPolicy.PRESIGNED_PUT_EXPIRE_SECONDS);

        Shortform shortform = Shortform.builder()
                .id(uploadId)
                .uploaderId(Long.valueOf(userId))
                .videoKey(videoKey)
                .thumbnailKey(thumbnailKey)
                .status(ShortformStatus.PENDING)
                .build();
        shortformRepository.save(shortform);

        return UploadInitResponse.builder()
                .uploadId(uploadId)
                .videoPresignedUrl(videoPresignedUrl)
                .thumbnailPresignedUrl(thumbnailPresignedUrl)
                .expiresIn((int) ShortformUploadPolicy.PRESIGNED_PUT_EXPIRE_SECONDS)
                .build();
    }

    /**
     * 숏폼 업로드 확정: S3 파일 검증 → 메타데이터 저장 → ACTIVE 전환
     * 1. uploadId로 PENDING 상태의 Shortform 조회
     * 2. HeadObject로 S3 영상/썸네일 존재 확인
     * 3. durationSeconds <= 30 검증
     * 4. Shortform 엔티티 업데이트 (title, aiSummary, durationSeconds, status=ACTIVE)
     * 5. Presigned GET URL 반환
     */
    @Transactional
    public UploadConfirmResponse confirmUpload(UploadConfirmRequest request) {
        Shortform shortform = shortformRepository.findById(request.getUploadId())
                .orElseThrow(() -> BusinessException.of(ErrorCode.SHORTFORM_UPLOAD_ID_NOT_FOUND));

        if (shortform.getStatus() != ShortformStatus.PENDING) {
            throw BusinessException.of(ErrorCode.CONFLICT, "이미 처리된 업로드 ID입니다.");
        }

        s3Uploader.validateObjectExists(shortform.getVideoKey());
        s3Uploader.validateObjectExists(shortform.getThumbnailKey());

        if (request.getDurationSeconds() > ShortformUploadPolicy.MAX_DURATION_SECONDS) {
            throw BusinessException.of(ErrorCode.SHORTFORM_DURATION_TOO_LONG);
        }

        shortform.setTitle(request.getTitle());
        shortform.setAiSummary(request.getAiSummary());
        shortform.setDurationSeconds(request.getDurationSeconds());
        shortform.setStatus(ShortformStatus.ACTIVE);

        List<ShortformStock> stocks = saveStockTags(shortform.getId(), request);

        String videoUrl = s3Uploader.generatePresignedGetUrl(shortform.getVideoKey(), ShortformUploadPolicy.PRESIGNED_GET_EXPIRE_SECONDS);
        String thumbnailUrl = s3Uploader.generatePresignedGetUrl(shortform.getThumbnailKey(), ShortformUploadPolicy.PRESIGNED_GET_EXPIRE_SECONDS);

        eventPublisher.publishEvent(new ShortformUploadedEvent(shortform.getId(), shortform.getVideoKey()));

        return UploadConfirmResponse.builder()
                .shortformId(shortform.getId())
                .videoUrl(videoUrl)
                .thumbnailUrl(thumbnailUrl)
                .status(shortform.getStatus().name())
                .stockTags(stocks.stream().map(StockTagResponse::from).toList())
                .build();
    }

    private List<ShortformStock> saveStockTags(String shortformId, UploadConfirmRequest request) {
        if (CollectionUtils.isEmpty(request.getStockTags())) {
            return List.of();
        }
        List<ShortformStock> stocks = request.getStockTags().stream()
                .map(tag -> ShortformStock.builder()
                        .shortformId(shortformId)
                        .stockTicker(tag.getStockTicker())
                        .stockName(tag.getStockName())
                        .market(tag.getMarket())
                        .build())
                .toList();
        return shortformStockRepository.saveAll(stocks);
    }

    // ── 검증 헬퍼 ──────────────────────────────────────────────────────────

    private void validateVideoFile(String contentType, long sizeBytes) {
        if (!ShortformUploadPolicy.VIDEO_CONTENT_TYPE.equals(contentType)) {
            throw BusinessException.of(ErrorCode.SHORTFORM_INVALID_FILE_TYPE, "영상은 video/mp4 형식만 허용됩니다.");
        }
        if (sizeBytes > ShortformUploadPolicy.MAX_VIDEO_SIZE_BYTES) {
            throw BusinessException.of(ErrorCode.SHORTFORM_FILE_TOO_LARGE, "영상 파일 크기는 50MB를 초과할 수 없습니다.");
        }
    }

    private void validateThumbnailFile(String contentType, long sizeBytes) {
        if (!ShortformUploadPolicy.ALLOWED_THUMBNAIL_TYPES.contains(contentType)) {
            throw BusinessException.of(ErrorCode.SHORTFORM_INVALID_FILE_TYPE, "썸네일은 image/jpeg 또는 image/png 형식만 허용됩니다.");
        }
        if (sizeBytes > ShortformUploadPolicy.MAX_THUMBNAIL_SIZE_BYTES) {
            throw BusinessException.of(ErrorCode.SHORTFORM_FILE_TOO_LARGE, "썸네일 파일 크기는 5MB를 초과할 수 없습니다.");
        }
    }
}
