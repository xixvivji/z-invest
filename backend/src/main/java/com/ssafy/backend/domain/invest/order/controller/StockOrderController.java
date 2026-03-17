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

@Tag(name = "주식 주문", description = "개인 주식계좌 주문 및 체결 조회 API")
@RestController
@RequestMapping("/api/v1/invest/orders")
@RequiredArgsConstructor
public class StockOrderController {

    private final StockOrderService stockOrderService;

    @Operation(summary = "내 주문내역 조회", description = "개인 주식계좌의 주문내역을 최신순으로 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<StockOrderResponse>>> getOrders(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(stockOrderService.getOrders(userId));
    }

    @Operation(summary = "내 체결내역 조회", description = "개인 주식계좌의 체결내역을 최신순으로 조회합니다.")
    @GetMapping("/executions")
    public ResponseEntity<ApiResponse<List<StockOrderExecutionResponse>>> getExecutions(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(stockOrderService.getExecutions(userId));
    }

    @Operation(summary = "주문내역 화면용 요약", description = "대기 주문 수, 체결 주문 수, 대기 주문 목록, 날짜별 체결 목록을 함께 조회합니다.")
    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<StockOrderOverviewResponse>> getOrderOverview(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(stockOrderService.getOrderOverview(userId));
    }

    @Operation(summary = "주문 미리보기", description = "시장가/지정가 기준 예상 체결가, 예상 금액, 주문 가능 여부를 조회합니다.")
    @PostMapping("/preview/{stockCode}")
    public ResponseEntity<ApiResponse<StockOrderPreviewResponse>> previewOrder(
            @AuthenticationPrincipal String userId,
            @PathVariable String stockCode,
            @Valid @RequestBody StockOrderCreateRequest request
    ) {
        return ApiResponses.ok(stockOrderService.previewOrder(userId, stockCode, request));
    }

    @Operation(summary = "주식 주문 생성", description = "개인 주식계좌에서 시장가 또는 지정가 주문을 생성합니다.")
    @PostMapping("/{stockCode}")
    public ResponseEntity<ApiResponse<StockOrderResponse>> createOrder(
            @AuthenticationPrincipal String userId,
            @Parameter(description = "종목코드", example = "005930")
            @PathVariable String stockCode,
            @Valid @RequestBody StockOrderCreateRequest request
    ) {
        return ApiResponses.created(stockOrderService.createOrder(userId, stockCode, request));
    }
}
