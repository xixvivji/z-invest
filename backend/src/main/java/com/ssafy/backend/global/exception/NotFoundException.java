package com.ssafy.backend.global.exception;

public class NotFoundException extends BusinessException {
    public NotFoundException() {
        super(ErrorCode.ENTITY_NOT_FOUND);
    }

    public NotFoundException(String message) {
        super(ErrorCode.ENTITY_NOT_FOUND, message);
    }
}
