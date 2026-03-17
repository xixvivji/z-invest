package com.ssafy.backend.domain.shortform.controller;

import com.ssafy.backend.domain.shortform.dto.UploadConfirmRequest;
import com.ssafy.backend.domain.shortform.dto.UploadConfirmResponse;
import com.ssafy.backend.domain.shortform.dto.UploadInitRequest;
import com.ssafy.backend.domain.shortform.dto.UploadInitResponse;
import com.ssafy.backend.domain.shortform.service.ShortformUploadService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "숏폼 업로드", description = "숏폼 업로드 Init/Confirm API")
@RestController
@RequestMapping("/api/v1/upload")
@RequiredArgsConstructor
public class ShortformUploadController {

    private final ShortformUploadService shortformUploadService;

    @Operation(
            summary = "숏폼 업로드 초기화",
            description = "영상과 썸네일의 S3 Presigned PUT URL을 발급합니다. 클라이언트는 반환된 URL로 직접 S3에 업로드 후 Confirm API를 호출해야 합니다."
    )
    @PostMapping("/init")
    public ResponseEntity<ApiResponse<UploadInitResponse>> initUpload(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody UploadInitRequest request
    ) {
        return ApiResponses.created(shortformUploadService.initUpload(userId, request));
    }

    @Operation(
            summary = "숏폼 업로드 확정",
            description = "S3 업로드 완료 후 메타데이터를 저장하고 숏폼을 ACTIVE 상태로 전환합니다. HeadObject로 S3 파일 존재를 검증합니다."
    )
    @PostMapping("/confirm")
    public ResponseEntity<ApiResponse<UploadConfirmResponse>> confirmUpload(
            @Valid @RequestBody UploadConfirmRequest request
    ) {
        return ApiResponses.created(shortformUploadService.confirmUpload(request));
    }
}
