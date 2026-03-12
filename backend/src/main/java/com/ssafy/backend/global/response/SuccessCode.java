package com.ssafy.backend.global.response;

import org.springframework.http.HttpStatus;

public enum SuccessCode {
    OK(HttpStatus.OK, "COMMON-200", "요청이 성공했습니다."),
    CREATED(HttpStatus.CREATED, "COMMON-201", "리소스가 생성되었습니다."),
    NO_CONTENT(HttpStatus.NO_CONTENT, "COMMON-204", "요청이 성공했고 반환할 데이터가 없습니다.");

    private final HttpStatus status;
    private final String code;
    private final String message;

    SuccessCode(HttpStatus status, String code, String message) {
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
