package com.ssafy.backend.domain.invest.order.controller;

import com.ssafy.backend.domain.invest.order.dto.StockOrderCreateRequest;
import com.ssafy.backend.domain.invest.order.dto.StockOrderExecutionResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderOverviewResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderPreviewResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderResponse;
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
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "주문", description = "개인 주식 주문 생성, 미리보기, 주문내역, 체결내역 조회 API입니다.")
@RestController
@RequestMapping("/api/v1/invest/orders")
@RequiredArgsConstructor
public class StockOrderController {

    private final StockOrderService stockOrderService;

    @Operation(summary = "주문내역 조회", description = "현재 로그인한 사용자의 주문내역 목록을 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<StockOrderResponse>>> getOrders(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(stockOrderService.getOrders(userId));
    }

    @Operation(summary = "체결내역 조회", description = "현재 로그인한 사용자의 체결내역 목록을 조회합니다.")
    @GetMapping("/executions")
    public ResponseEntity<ApiResponse<List<StockOrderExecutionResponse>>> getExecutions(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(stockOrderService.getExecutions(userId));
    }

    @Operation(summary = "주문 개요 조회", description = "주문 화면과 주문내역 화면에 필요한 주문 요약 정보를 조회합니다.")
    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<StockOrderOverviewResponse>> getOrderOverview(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(stockOrderService.getOrderOverview(userId));
    }

    @Operation(
            summary = "주문 미리보기",
            description = "실제 주문 전에 예상 체결가, 예상 금액, 주문 가능 여부를 미리 확인합니다."
    )
    @PostMapping("/preview/{stockCode}")
    public ResponseEntity<ApiResponse<StockOrderPreviewResponse>> previewOrder(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "주문할 종목코드", example = "005930")
            @PathVariable String stockCode,
            @Valid @RequestBody StockOrderCreateRequest request
    ) {
        return ApiResponses.ok(stockOrderService.previewOrder(userId, stockCode, request));
    }

    @Operation(
            summary = "주문 생성",
            description = "종목코드와 주문 요청 정보를 기준으로 매수 또는 매도 주문을 생성합니다."
    )
    @PostMapping("/{stockCode}")
    public ResponseEntity<ApiResponse<StockOrderResponse>> createOrder(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "주문할 종목코드", example = "005930")
            @PathVariable String stockCode,
            @Valid @RequestBody StockOrderCreateRequest request
    ) {
        return ApiResponses.created(stockOrderService.createOrder(userId, stockCode, request));
    }
}
