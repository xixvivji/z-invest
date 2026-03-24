package com.ssafy.backend.global.s3;

import com.ssafy.backend.global.config.AwsProperties;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import java.time.Duration;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.HeadObjectRequest;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

@Slf4j
@Component
@RequiredArgsConstructor
public class S3Uploader {

    private final S3Client s3Client;
    private final S3Presigner s3Presigner;
    private final AwsProperties awsProperties;

    public String generatePresignedPutUrl(String key, String contentType, long expireSeconds) {
        PutObjectPresignRequest presignRequest = PutObjectPresignRequest.builder()
                .signatureDuration(Duration.ofSeconds(expireSeconds))
                .putObjectRequest(PutObjectRequest.builder()
                        .bucket(awsProperties.getS3().getBucket())
                        .key(key)
                        .contentType(contentType)
                        .build())
                .build();

        return s3Presigner.presignPutObject(presignRequest).url().toString();
    }

    public String generatePresignedGetUrl(String key, long expireSeconds) {
        GetObjectPresignRequest presignRequest = GetObjectPresignRequest.builder()
                .signatureDuration(Duration.ofSeconds(expireSeconds))
                .getObjectRequest(GetObjectRequest.builder()
                        .bucket(awsProperties.getS3().getBucket())
                        .key(key)
                        .build())
                .build();

        return s3Presigner.presignGetObject(presignRequest).url().toString();
    }

    public void validateObjectExists(String key) {
        try {
            s3Client.headObject(HeadObjectRequest.builder()
                    .bucket(awsProperties.getS3().getBucket())
                    .key(key)
                    .build());
        } catch (NoSuchKeyException exception) {
            log.warn("S3 object not found: key={}", key);
            throw BusinessException.of(
                    ErrorCode.S3_OBJECT_NOT_FOUND,
                    "S3 object does not exist: " + key
            );
        } catch (Exception exception) {
            log.error("S3 headObject failed: key={}", key, exception);
            throw BusinessException.of(
                    ErrorCode.S3_ACCESS_ERROR,
                    "An error occurred while validating the S3 object."
            );
        }
    }

    public void deleteObjectQuietly(String key) {
        if (key == null || key.isBlank()) {
            return;
        }

        try {
            s3Client.deleteObject(DeleteObjectRequest.builder()
                    .bucket(awsProperties.getS3().getBucket())
                    .key(key)
                    .build());
        } catch (Exception exception) {
            log.warn("Failed to delete S3 object quietly: key={}", key, exception);
        }
    }
}
