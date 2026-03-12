package com.ssafy.backend.global.security.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ErrorResponse;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;

@Component
public class JwtAuthenticationFailureHandler {
    private final ObjectMapper objectMapper;

    public JwtAuthenticationFailureHandler(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public void onAuthenticationFailure(HttpServletResponse response, BusinessException exception) throws IOException {
        ErrorCode errorCode = exception.getErrorCode();
        response.setStatus(errorCode.getStatus().value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        objectMapper.writeValue(
                response.getWriter(),
                ApiResponse.error(ErrorResponse.of(errorCode.getStatus().value(), errorCode.getCode(), exception.getMessage()))
        );
    }
}
