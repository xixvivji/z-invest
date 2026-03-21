package com.ssafy.backend.global.exception.handler;

import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ErrorResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import software.amazon.awssdk.core.exception.SdkClientException;
import software.amazon.awssdk.services.s3.model.S3Exception;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiResponse<Void>> handleBusinessException(BusinessException exception) {
        ErrorCode errorCode = exception.getErrorCode();
        return ResponseEntity.status(errorCode.getStatus())
                .body(ApiResponse.error(
                        ErrorResponse.of(errorCode.getStatus().value(), errorCode.getCode(), exception.getMessage())
                ));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleMethodArgumentNotValidException(
            MethodArgumentNotValidException exception
    ) {
        FieldError fieldError = exception.getBindingResult().getFieldError();
        String message = fieldError != null ? fieldError.getDefaultMessage() : ErrorCode.INVALID_INPUT_VALUE.getMessage();
        return badRequest(ErrorCode.INVALID_INPUT_VALUE.getCode(), message);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Void>> handleIllegalArgumentException(IllegalArgumentException exception) {
        return badRequest(ErrorCode.INVALID_INPUT_VALUE.getCode(), exception.getMessage());
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<ApiResponse<Void>> handleIllegalStateException(IllegalStateException exception) {
        return ResponseEntity.status(ErrorCode.CONFLICT.getStatus())
                .body(ApiResponse.error(
                        ErrorResponse.of(
                                ErrorCode.CONFLICT.getStatus().value(),
                                ErrorCode.CONFLICT.getCode(),
                                exception.getMessage()
                        )
                ));
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiResponse<Void>> handleMethodArgumentTypeMismatchException(
            MethodArgumentTypeMismatchException exception
    ) {
        String message = String.format(
                "'%s' parameter has an invalid value: %s",
                exception.getName(),
                exception.getValue()
        );
        return badRequest(ErrorCode.INVALID_INPUT_VALUE.getCode(), message);
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ApiResponse<Void>> handleMissingServletRequestParameterException(
            MissingServletRequestParameterException exception
    ) {
        String message = String.format("Required request parameter '%s' is missing.", exception.getParameterName());
        return badRequest(ErrorCode.INVALID_INPUT_VALUE.getCode(), message);
    }

    @ExceptionHandler(NumberFormatException.class)
    public ResponseEntity<ApiResponse<Void>> handleNumberFormatException(NumberFormatException exception) {
        return badRequest(ErrorCode.INVALID_INPUT_VALUE.getCode(), "Invalid number format: " + exception.getMessage());
    }

    @ExceptionHandler(S3Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleS3Exception(S3Exception exception) {
        log.error("S3 exception: statusCode={}, message={}", exception.statusCode(), exception.getMessage());
        return ResponseEntity.status(ErrorCode.S3_ACCESS_ERROR.getStatus())
                .body(ApiResponse.error(
                        ErrorResponse.of(
                                ErrorCode.S3_ACCESS_ERROR.getStatus().value(),
                                ErrorCode.S3_ACCESS_ERROR.getCode(),
                                ErrorCode.S3_ACCESS_ERROR.getMessage()
                        )
                ));
    }

    @ExceptionHandler(SdkClientException.class)
    public ResponseEntity<ApiResponse<Void>> handleSdkClientException(SdkClientException exception) {
        log.error("AWS SDK client exception: {}", exception.getMessage());
        return ResponseEntity.status(ErrorCode.S3_ACCESS_ERROR.getStatus())
                .body(ApiResponse.error(
                        ErrorResponse.of(
                                ErrorCode.S3_ACCESS_ERROR.getStatus().value(),
                                ErrorCode.S3_ACCESS_ERROR.getCode(),
                                ErrorCode.S3_ACCESS_ERROR.getMessage()
                        )
                ));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleException(Exception exception) {
        log.error("Unhandled exception", exception);
        return ResponseEntity.status(ErrorCode.INTERNAL_SERVER_ERROR.getStatus())
                .body(ApiResponse.error(
                        ErrorResponse.of(
                                ErrorCode.INTERNAL_SERVER_ERROR.getStatus().value(),
                                ErrorCode.INTERNAL_SERVER_ERROR.getCode(),
                                ErrorCode.INTERNAL_SERVER_ERROR.getMessage()
                        )
                ));
    }

    private ResponseEntity<ApiResponse<Void>> badRequest(String code, String message) {
        return ResponseEntity.status(ErrorCode.INVALID_INPUT_VALUE.getStatus())
                .body(ApiResponse.error(
                        ErrorResponse.of(
                                ErrorCode.INVALID_INPUT_VALUE.getStatus().value(),
                                code,
                                message
                        )
                ));
    }
}
