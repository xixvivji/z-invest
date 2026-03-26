package com.ssafy.backend.domain.profile.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.profile.dto.ProfileImagePresignRequest;
import com.ssafy.backend.domain.profile.dto.ProfileImagePresignResponse;
import com.ssafy.backend.domain.profile.dto.ProfileUpdateRequest;
import com.ssafy.backend.global.s3.S3Uploader;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProfileUpdateService {

    private static final String PROFILE_IMAGE_PREFIX = "profile-images/";
    private static final long PRESIGNED_PUT_EXPIRE_SECONDS = 900L;

    private final AppUserResolver appUserResolver;
    private final S3Uploader s3Uploader;

    @Transactional
    public void updateProfile(String userId, ProfileUpdateRequest request) {
        AppUser appUser = appUserResolver.resolve(userId);
        appUser.setName(request.name());
        appUser.setProfilePublic(request.profilePublic());
        if (request.profileImageKey() != null) {
            appUser.setProfileImageKey(request.profileImageKey());
        }
    }

    public ProfileImagePresignResponse generateProfileImagePresignedUrl(
            String userId,
            ProfileImagePresignRequest request
    ) {
        AppUser appUser = appUserResolver.resolve(userId);
        String ext = extractExtension(request.contentType());
        String s3Key = PROFILE_IMAGE_PREFIX + appUser.getId() + "/" + UUID.randomUUID() + ext;
        String presignedPutUrl = s3Uploader.generatePresignedPutUrl(s3Key, request.contentType(), PRESIGNED_PUT_EXPIRE_SECONDS);
        return new ProfileImagePresignResponse(presignedPutUrl, s3Key);
    }

    private String extractExtension(String contentType) {
        return switch (contentType) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };
    }
}
