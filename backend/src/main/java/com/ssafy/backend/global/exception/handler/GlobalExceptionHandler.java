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
@RestControllerAdvice // 모든 컨트롤러에서 발생한 예외 가로채는 전역 핸들러
public class GlobalExceptionHandler {

    // ── 비즈니스 예외 ──────────────────────────────────────────────────────────

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiResponse<Void>> handleBusinessException(BusinessException exception) {
        ErrorCode errorCode = exception.getErrorCode();
        return ResponseEntity.status(errorCode.getStatus())
                .body(ApiResponse.error(
                        ErrorResponse.of(errorCode.getStatus().value(), errorCode.getCode(),
                                exception.getMessage())
                ));
    }

    // ── 요청 검증 실패 ─────────────────────────────────────────────────────────

    /**
     * @Valid 실패: RequestBody 필드 검증
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleMethodArgumentNotValidException(
            MethodArgumentNotValidException exception
    ) {
        FieldError fieldError = exception.getBindingResult().getFieldError();
        String message = fieldError != null ? fieldError.getDefaultMessage() :
                ErrorCode.INVALID_INPUT_VALUE.getMessage();

        return badRequest(ErrorCode.INVALID_INPUT_VALUE.getCode(), message);
    }

    /**
     * @RequestParam 타입 불일치: 잘못된 enum 값 등
     */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiResponse<Void>> handleMethodArgumentTypeMismatchException(
            MethodArgumentTypeMismatchException exception
    ) {
        String message = String.format("'%s' 파라미터 값이 올바르지 않습니다: %s",
                exception.getName(), exception.getValue());
        return badRequest(ErrorCode.INVALID_INPUT_VALUE.getCode(), message);
    }

    /**
     * 필수 @RequestParam 누락
     */
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ApiResponse<Void>> handleMissingServletRequestParameterException(
            MissingServletRequestParameterException exception
    ) {
        String message = String.format("필수 파라미터 '%s'가 누락되었습니다.", exception.getParameterName());
        return badRequest(ErrorCode.INVALID_INPUT_VALUE.getCode(), message);
    }

    /**
     * 커서 파싱 실패 등 숫자 형식 오류
     */
    @ExceptionHandler(NumberFormatException.class)
    public ResponseEntity<ApiResponse<Void>> handleNumberFormatException(
            NumberFormatException exception) {
        return badRequest(ErrorCode.INVALID_INPUT_VALUE.getCode(),
                "잘못된 형식의 값입니다: " + exception.getMessage());
    }

    // ── S3 예외 ────────────────────────────────────────────────────────────────

    /**
     * AWS SDK S3 서비스 오류 (4xx/5xx 응답)
     */
    @ExceptionHandler(S3Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleS3Exception(S3Exception exception) {
        log.error("S3 서비스 오류: statusCode={}, message={}", exception.statusCode(),
                exception.getMessage());
        return ResponseEntity.status(ErrorCode.S3_ACCESS_ERROR.getStatus())
                .body(ApiResponse.error(
                        ErrorResponse.of(
                                ErrorCode.S3_ACCESS_ERROR.getStatus().value(),
                                ErrorCode.S3_ACCESS_ERROR.getCode(),
                                ErrorCode.S3_ACCESS_ERROR.getMessage()
                        )
                ));
    }

    /**
     * AWS SDK 클라이언트 오류 (네트워크, 설정 문제 등)
     */
    @ExceptionHandler(SdkClientException.class)
    public ResponseEntity<ApiResponse<Void>> handleSdkClientException(
            SdkClientException exception) {
        log.error("S3 클라이언트 오류: {}", exception.getMessage());
        return ResponseEntity.status(ErrorCode.S3_ACCESS_ERROR.getStatus())
                .body(ApiResponse.error(
                        ErrorResponse.of(
                                ErrorCode.S3_ACCESS_ERROR.getStatus().value(),
                                ErrorCode.S3_ACCESS_ERROR.getCode(),
                                ErrorCode.S3_ACCESS_ERROR.getMessage()
                        )
                ));
    }

    // ── 최종 catch-all ────────────────────────────────────────────────────────

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleException(Exception exception) {
        log.error("처리되지 않은 예외 발생", exception);
        return ResponseEntity.status(ErrorCode.INTERNAL_SERVER_ERROR.getStatus())
                .body(ApiResponse.error(
                        ErrorResponse.of(
                                ErrorCode.INTERNAL_SERVER_ERROR.getStatus().value(),
                                ErrorCode.INTERNAL_SERVER_ERROR.getCode(),
                                ErrorCode.INTERNAL_SERVER_ERROR.getMessage()
                        )
                ));
    }

    // ── 헬퍼 ─────────────────────────────────────────────────────────────────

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
