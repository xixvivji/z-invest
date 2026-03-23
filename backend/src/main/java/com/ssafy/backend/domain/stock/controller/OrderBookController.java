package com.ssafy.backend.domain.stock.controller;

import com.ssafy.backend.domain.stock.service.OrderBookService;
import com.ssafy.backend.domain.stock.service.StockTradingWindowService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/market")
@RequiredArgsConstructor
@Tag(name = "호가창 API", description = "실시간 주식 호가 데이터 구독 (한국투자증권 WebSocket 연동, mock 모드 지원)")
public class OrderBookController {

    private final OrderBookService orderBookService;
    private final StockTradingWindowService stockTradingWindowService;

    @GetMapping("/status")
    @Operation(summary = "서버 상태 조회",
               description = "mock 모드 여부, 현재 구독 중인 종목 코드 목록, KIS WS URL 반환")
    public ResponseEntity<Map<String, Object>> status() {
        return ResponseEntity.ok(Map.of(
                "mockMode", orderBookService.isMockMode(),
                "subscribedCodes", orderBookService.getSubscribedCodes(),
                "kisWsUrl", orderBookService.getKisWsUrl(),
                "tradingAvailable", stockTradingWindowService.isTradingAvailableNow(),
                "tradingWindowMessage", stockTradingWindowService.getTradingWindowMessage()
        ));
    }

    @PostMapping("/subscribe")
    @Operation(summary = "종목 구독",
               description = "종목 코드(stockCode)를 받아 실시간 호가 구독 시작. "
                           + "STOMP /topic/orderbook/{stockCode} 로 1초마다 데이터 수신.")
    public ResponseEntity<Map<String, Object>> subscribe(@RequestBody Map<String, String> body) {
        String stockCode = body.get("stockCode");
        if (stockCode == null || stockCode.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "stockCode is required"));
        }
        stockCode = stockCode.trim().toUpperCase();
        boolean ok = orderBookService.subscribe(stockCode);
        return ResponseEntity.ok(Map.of(
                "stockCode", stockCode,
                "subscribed", ok,
                "mockMode", orderBookService.isMockMode(),
                "topic", "/topic/orderbook/" + stockCode
        ));
    }

    @DeleteMapping("/subscribe/{stockCode}")
    @Operation(summary = "종목 구독 해제")
    public ResponseEntity<Map<String, Object>> unsubscribe(@PathVariable String stockCode) {
        orderBookService.unsubscribe(stockCode.trim().toUpperCase());
        return ResponseEntity.ok(Map.of("stockCode", stockCode, "unsubscribed", true));
    }

    @GetMapping("/diagnose")
    @Operation(summary = "KIS 연결 진단")
    public ResponseEntity<Map<String, Object>> diagnose() {
        return ResponseEntity.ok(orderBookService.diagnoseConnection());
    }

    @PostMapping("/mock-mode/toggle")
    @Operation(summary = "[임시] mock 모드 런타임 토글")
    public ResponseEntity<Map<String, Object>> toggleMockMode() {
        boolean current = orderBookService.toggleMockOverride();
        return ResponseEntity.ok(Map.of("mockMode", current));
    }

    @PostMapping("/approval-key")
    @Operation(summary = "한국투자증권 Approval Key 발급")
    public ResponseEntity<Map<String, Object>> getApprovalKey() {
        String key = orderBookService.fetchApprovalKey();
        if (key == null) {
            return ResponseEntity.ok(Map.of(
                    "approvalKey", "null",
                    "message", "KIS credentials not configured or mock mode enabled"
            ));
        }
        return ResponseEntity.ok(Map.of("approvalKey", key));
    }
}
