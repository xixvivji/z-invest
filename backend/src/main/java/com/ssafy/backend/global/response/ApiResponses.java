package com.ssafy.backend.global.response;

import org.springframework.http.ResponseEntity;

public final class ApiResponses {
    private ApiResponses() {
    }

    public static <T> ResponseEntity<ApiResponse<T>> ok(T data) {
        return success(SuccessCode.OK, data);
    }

    public static <T> ResponseEntity<ApiResponse<T>> created(T data) {
        return success(SuccessCode.CREATED, data);
    }

    public static ResponseEntity<ApiResponse<Void>> noContent() {
        return success(SuccessCode.NO_CONTENT, null);
    }

    public static <T> ResponseEntity<ApiResponse<T>> success(SuccessCode successCode, T data) {
        return ResponseEntity.status(successCode.getStatus())
                .body(ApiResponse.success(successCode, data));
    }
}
