package com.ssafy.backend.global.exception;

public class UnprocessableEntityException extends BusinessException {
    public UnprocessableEntityException() {
        super(ErrorCode.UNPROCESSABLE_ENTITY);
    }

    public UnprocessableEntityException(String message) {
        super(ErrorCode.UNPROCESSABLE_ENTITY, message);
    }
}
