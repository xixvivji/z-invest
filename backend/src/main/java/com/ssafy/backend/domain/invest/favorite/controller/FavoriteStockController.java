package com.ssafy.backend.domain.invest.favorite.controller;

import com.ssafy.backend.domain.invest.favorite.dto.FavoriteStockResponse;
import com.ssafy.backend.domain.invest.favorite.service.FavoriteStockService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "관심종목", description = "사용자 관심종목 조회 및 관리 API")
@RestController
@RequestMapping("/api/v1/invest/favorites")
@RequiredArgsConstructor
public class FavoriteStockController {

    private final FavoriteStockService favoriteStockService;

    @Operation(summary = "관심종목 목록 조회", description = "현재 로그인한 사용자의 관심종목 목록과 현재가 요약 정보를 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<FavoriteStockResponse>>> getFavorites(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(favoriteStockService.getFavorites(userId));
    }

    @Operation(summary = "관심종목 추가", description = "종목 코드를 기준으로 관심종목에 추가합니다.")
    @PostMapping("/{stockCode}")
    public ResponseEntity<ApiResponse<FavoriteStockResponse>> addFavorite(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "종목 코드", example = "005930")
            @PathVariable String stockCode
    ) {
        return ApiResponses.created(favoriteStockService.addFavorite(userId, stockCode));
    }

    @Operation(summary = "관심종목 삭제", description = "종목 코드를 기준으로 관심종목에서 제거합니다.")
    @DeleteMapping("/{stockCode}")
    public ResponseEntity<ApiResponse<Void>> removeFavorite(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "종목 코드", example = "005930")
            @PathVariable String stockCode
    ) {
        favoriteStockService.removeFavorite(userId, stockCode);
        return ApiResponses.noContent();
    }
}