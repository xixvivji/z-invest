package com.ssafy.backend.global.response;

import java.time.LocalDateTime;

public record ApiResponse<T>(
        boolean success,
        int status,
        String code,
        String message,
        T data,
        LocalDateTime timestamp
) {
    public static <T> ApiResponse<T> success(SuccessCode successCode, T data) {
        return new ApiResponse<>(
                true,
                successCode.getStatus().value(),
                successCode.getCode(),
                successCode.getMessage(),
                data,
                LocalDateTime.now()
        );
    }

    public static ApiResponse<Void> error(ErrorResponse error) {
        return new ApiResponse<>(
                false,
                error.status(),
                error.code(),
                error.message(),
                null,
                error.timestamp()
        );
    }
}
