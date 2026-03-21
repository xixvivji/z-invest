package com.ssafy.backend.domain.profile.dto;

public record ProfileImagePresignResponse(
        String presignedPutUrl,
        String s3Key
) {
}
