package com.ssafy.backend.global.exception;

import org.springframework.http.HttpStatus;

public enum ErrorCode {
    INVALID_INPUT_VALUE(HttpStatus.BAD_REQUEST, "COMMON-400", "잘못된 요청입니다."),
    METHOD_NOT_ALLOWED(HttpStatus.METHOD_NOT_ALLOWED, "COMMON-405", "지원하지 않는 HTTP 메서드입니다."),
    ENTITY_NOT_FOUND(HttpStatus.NOT_FOUND, "COMMON-404", "요청한 리소스를 찾을 수 없습니다."),
    CONFLICT(HttpStatus.CONFLICT, "COMMON-409", "이미 처리된 요청이거나 충돌이 발생했습니다."),
    UNPROCESSABLE_ENTITY(HttpStatus.UNPROCESSABLE_ENTITY, "COMMON-422", "요청은 올바르지만 처리할 수 없습니다."),

    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "AUTH-401", "인증이 필요합니다."),
    INVALID_TOKEN(HttpStatus.UNAUTHORIZED, "AUTH-401-1", "유효하지 않은 토큰입니다."),
    ACCESS_DENIED(HttpStatus.FORBIDDEN, "AUTH-403", "접근 권한이 없습니다."),

    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "COMMON-500", "서버 내부 오류가 발생했습니다."),
    SERVICE_UNAVAILABLE(HttpStatus.SERVICE_UNAVAILABLE, "COMMON-503", "일시적으로 서비스를 사용할 수 없습니다."),

    // S3
    S3_OBJECT_NOT_FOUND(HttpStatus.UNPROCESSABLE_ENTITY, "S3-422-1", "S3에 파일이 존재하지 않습니다."),
    S3_ACCESS_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "S3-500-1", "S3 파일 접근 중 오류가 발생했습니다."),

    // Shortform
    SHORTFORM_NOT_FOUND(HttpStatus.NOT_FOUND, "SHORTFORM-404", "숏폼을 찾을 수 없습니다."),
    SHORTFORM_UPLOAD_ID_NOT_FOUND(HttpStatus.NOT_FOUND, "SHORTFORM-404-1", "업로드 ID를 찾을 수 없습니다."),
    SHORTFORM_INVALID_FILE_TYPE(HttpStatus.BAD_REQUEST, "SHORTFORM-400-1", "지원하지 않는 파일 형식입니다."),
    SHORTFORM_FILE_TOO_LARGE(HttpStatus.BAD_REQUEST, "SHORTFORM-400-2", "파일 크기가 허용 범위를 초과합니다."),
    SHORTFORM_DURATION_TOO_LONG(HttpStatus.BAD_REQUEST, "SHORTFORM-400-3", "영상 길이는 30초를 초과할 수 없습니다.");

    private final HttpStatus status;
    private final String code;
    private final String message;

    ErrorCode(HttpStatus status, String code, String message) {
        this.status = status;
        this.code = code;
        this.message = message;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getCode() {
        return code;
    }

    public String getMessage() {
        return message;
    }
}
