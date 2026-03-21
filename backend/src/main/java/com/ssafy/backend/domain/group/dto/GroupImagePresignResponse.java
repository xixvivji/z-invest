package com.ssafy.backend.domain.group.dto;

public record GroupImagePresignResponse(
        String presignedPutUrl,
        String s3Key
) {
}
