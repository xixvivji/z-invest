package com.ssafy.backend.global.s3;

import com.ssafy.backend.global.config.AwsProperties;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.HeadObjectRequest;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

import java.time.Duration;

@Slf4j
@Component
@RequiredArgsConstructor
public class S3Uploader {

    private final S3Client s3Client;
    private final S3Presigner s3Presigner;
    private final AwsProperties awsProperties;

    /**
     * Presigned PUT URL 생성 (클라이언트가 직접 S3에 업로드할 때 사용)
     */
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

    /**
     * Presigned GET URL 생성 (클라이언트가 파일을 조회할 때 사용)
     */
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

    /**
     * S3 객체 존재 여부 검증 (HeadObject)
     *
     * @throws BusinessException S3_OBJECT_NOT_FOUND - 파일이 없을 때
     * @throws BusinessException S3_ACCESS_ERROR     - S3 접근 오류 시
     */
    public void validateObjectExists(String key) {
        try {
            s3Client.headObject(HeadObjectRequest.builder()
                    .bucket(awsProperties.getS3().getBucket())
                    .key(key)
                    .build());
        } catch (NoSuchKeyException e) {
            log.warn("S3 object not found: key={}", key);
            throw BusinessException.of(ErrorCode.S3_OBJECT_NOT_FOUND, "S3에 파일이 존재하지 않습니다: " + key);
        } catch (Exception e) {
            log.error("S3 HeadObject 실패: key={}", key, e);
            throw BusinessException.of(ErrorCode.S3_ACCESS_ERROR, "S3 파일 검증 중 오류가 발생했습니다.");
        }
    }
}
