package com.ssafy.backend.global.exception;

public class BadRequestException extends BusinessException {
    public BadRequestException() {
        super(ErrorCode.INVALID_INPUT_VALUE);
    }

    public BadRequestException(String message) {
        super(ErrorCode.INVALID_INPUT_VALUE, message);
    }
}
