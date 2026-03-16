package com.ssafy.backend.domain.invest.order.controller;

import com.ssafy.backend.domain.invest.order.dto.StockOrderCreateRequest;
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

@Tag(name = "주문내역", description = "금융망 기반 주문 및 주문내역 API")
@RestController
@RequestMapping("/api/v1/invest/orders")
@RequiredArgsConstructor
public class StockOrderController {

    private final StockOrderService stockOrderService;

    @Operation(summary = "주문내역 조회", description = "현재 로그인한 사용자의 주문내역을 최신순으로 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<StockOrderResponse>>> getOrders(
            @AuthenticationPrincipal String userId
    ) {
        return ApiResponses.ok(stockOrderService.getOrders(userId));
    }

    @Operation(
            summary = "주문 생성",
            description = "금융망 PERSONAL 계좌를 사용해 실제 자금 이동을 수행한 뒤 주문을 생성합니다. " +
                    "매수는 계좌 출금, 매도는 계좌 입금이 성공한 경우에만 체결 처리됩니다."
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
