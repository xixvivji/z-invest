package com.ssafy.backend.domain.invest.order.controller;

import com.ssafy.backend.domain.invest.order.dto.StockOrderCancelResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderCreateRequest;
import com.ssafy.backend.domain.invest.order.dto.StockOrderExecutionResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderOverviewResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderPreviewResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderUpdateRequest;
import com.ssafy.backend.domain.invest.order.service.StockOrderService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.ApiResponses;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "주문", description = "주식 주문 조회, 미리보기, 생성, 수정, 취소 API")
@RestController
@RequestMapping("/api/v1/invest/orders")
@RequiredArgsConstructor
public class StockOrderController {

    private final StockOrderService stockOrderService;

    @Operation(summary = "주문 목록 조회", description = "사용자의 전체 주문 목록을 최신순으로 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<StockOrderResponse>>> getOrders(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(stockOrderService.getOrders(userId));
    }

    @Operation(summary = "체결 목록 조회", description = "사용자의 체결 내역을 최신순으로 조회합니다.")
    @GetMapping("/executions")
    public ResponseEntity<ApiResponse<List<StockOrderExecutionResponse>>> getExecutions(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(stockOrderService.getExecutions(userId));
    }

    @Operation(summary = "주문 요약 조회", description = "대기 주문 수와 체결 주문 수, 날짜별 체결 내역을 조회합니다.")
    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<StockOrderOverviewResponse>> getOrderOverview(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(stockOrderService.getOrderOverview(userId));
    }

    @Operation(summary = "주문 미리보기", description = "주문 예상 체결가와 가능 여부를 미리 계산합니다.")
    @PostMapping("/preview/{stockCode}")
    public ResponseEntity<ApiResponse<StockOrderPreviewResponse>> previewOrder(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "종목 코드", example = "005930")
            @PathVariable String stockCode,
            @Valid @RequestBody StockOrderCreateRequest request
    ) {
        return ApiResponses.ok(stockOrderService.previewOrder(userId, stockCode, request));
    }

    @Operation(summary = "주문 생성", description = "시장가 또는 지정가 주문을 생성합니다.")
    @PostMapping("/{stockCode}")
    public ResponseEntity<ApiResponse<StockOrderResponse>> createOrder(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "종목 코드", example = "005930")
            @PathVariable String stockCode,
            @Valid @RequestBody StockOrderCreateRequest request
    ) {
        return ApiResponses.created(stockOrderService.createOrder(userId, stockCode, request));
    }

    @Operation(summary = "미체결 주문 수정", description = "대기 상태의 지정가 주문 수량과 가격을 수정합니다.")
    @PatchMapping("/{orderId}")
    public ResponseEntity<ApiResponse<StockOrderResponse>> updateOrder(
            @AuthenticationPrincipal String userId,
            @PathVariable Long orderId,
            @Valid @RequestBody StockOrderUpdateRequest request
    ) {
        return ApiResponses.ok(stockOrderService.updateOrder(userId, orderId, request));
    }

    @Operation(summary = "미체결 주문 취소", description = "대기 상태의 지정가 주문을 취소합니다.")
    @DeleteMapping("/{orderId}")
    public ResponseEntity<ApiResponse<StockOrderCancelResponse>> cancelOrder(
            @AuthenticationPrincipal String userId,
            @PathVariable Long orderId
    ) {
        return ApiResponses.ok(stockOrderService.cancelOrder(userId, orderId));
    }
}
