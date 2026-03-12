package com.ssafy.backend.global.exception;

public class ServiceUnavailableException extends BusinessException {
    public ServiceUnavailableException() {
        super(ErrorCode.SERVICE_UNAVAILABLE);
    }

    public ServiceUnavailableException(String message) {
        super(ErrorCode.SERVICE_UNAVAILABLE, message);
    }
}
