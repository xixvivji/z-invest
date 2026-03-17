package com.ssafy.backend.domain.shortform.support;

import java.util.Set;

/**
 * 숏폼 업로드 정책 상수
 *
 * S3 폴더 구조:
 *   z-invest/
 *   └── shortforms/
 *       └── raw/
 *           ├── video/{uploadId}.mp4
 *           └── thumbnail/{uploadId}.jpg|png
 *
 * 파일 정책:
 *   - 영상: video/mp4, 최대 50MB
 *   - 썸네일: 사용자가 직접 선택 (자동 추출 없음), image/jpeg 또는 image/png, 최대 5MB
 */
public final class ShortformUploadPolicy {

    private ShortformUploadPolicy() {}

    // S3 key 경로
    public static final String VIDEO_KEY_PREFIX      = "shortforms/raw/video/";
    public static final String THUMBNAIL_KEY_PREFIX  = "shortforms/raw/thumbnail/";
    public static final String VIDEO_EXTENSION       = ".mp4";

    // 허용 Content-Type
    public static final String VIDEO_CONTENT_TYPE              = "video/mp4";
    public static final Set<String> ALLOWED_THUMBNAIL_TYPES    = Set.of("image/jpeg", "image/png");

    // 파일 크기 제한
    public static final long MAX_VIDEO_SIZE_BYTES      = 50L * 1024 * 1024; // 50 MB
    public static final long MAX_THUMBNAIL_SIZE_BYTES  =  5L * 1024 * 1024; //  5 MB

    // 영상 길이 제한
    public static final int MAX_DURATION_SECONDS = 30;

    // Presigned URL 만료 시간
    public static final long PRESIGNED_PUT_EXPIRE_SECONDS = 900L;
    public static final long PRESIGNED_GET_EXPIRE_SECONDS = 3600L;

    public static String videoKey(String uploadId) {
        return VIDEO_KEY_PREFIX + uploadId + VIDEO_EXTENSION;
    }

    public static String thumbnailKey(String uploadId, String contentType) {
        String ext = "image/png".equals(contentType) ? ".png" : ".jpg";
        return THUMBNAIL_KEY_PREFIX + uploadId + ext;
    }
}
