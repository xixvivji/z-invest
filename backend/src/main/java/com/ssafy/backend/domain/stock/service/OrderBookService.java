package com.ssafy.backend.domain.stock.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.backend.global.config.KisProperties;
import com.ssafy.backend.domain.stock.dto.OrderBook;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import okhttp3.WebSocket;
import okhttp3.WebSocketListener;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderBookService {

    private final SimpMessagingTemplate messagingTemplate;
    private final KisProperties kisProps;
    private final ObjectMapper objectMapper;

    private String approvalKey;
    private WebSocket kisWebSocket;
    private OkHttpClient okHttpClient;

    private final Set<String> subscribedCodes = ConcurrentHashMap.newKeySet();
    private volatile boolean mockOverride = false;

    // ─── OkHttpClient ─────────────────────────────────────────────────────────

    private OkHttpClient getOkHttpClient() {
        if (okHttpClient != null) return okHttpClient;
        okHttpClient = new OkHttpClient();
        return okHttpClient;
    }

    // ─── Approval Key ─────────────────────────────────────────────────────────

    public String fetchApprovalKey() {
        if (!kisProps.isConfigured()) return null;
        try {
            String bodyJson = objectMapper.writeValueAsString(Map.of(
                    "grant_type", "client_credentials",
                    "appkey",     kisProps.getAppKey(),
                    "secretkey",  kisProps.getAppSecret()
            ));

            Request request = new Request.Builder()
                    .url(kisProps.getBaseUrl() + "/oauth2/Approval")
                    .post(RequestBody.create(bodyJson, MediaType.parse("application/json")))
                    .build();

            try (Response response = getOkHttpClient().newCall(request).execute()) {
                String responseBody = response.body() != null ? response.body().string() : "";
                log.info("Approval key response [{}]: {}", response.code(), responseBody);

                @SuppressWarnings("unchecked")
                Map<String, Object> json = objectMapper.readValue(responseBody, Map.class);
                if (json.containsKey("approval_key")) {
                    approvalKey = (String) json.get("approval_key");
                    log.info("KIS approval key obtained");
                    return approvalKey;
                }
                log.error("approval_key not in response: {}", responseBody);
            }
        } catch (Exception e) {
            log.error("Failed to fetch KIS approval key: {}", e.getMessage(), e);
        }
        return null;
    }

    // ─── WebSocket Connection ────────────────────────────────────────────────

    public boolean connectKisWebSocket() {
        if (approvalKey == null) fetchApprovalKey();
        if (approvalKey == null) {
            log.error("No approval key - cannot connect WS");
            return false;
        }
        try {
            Request request = new Request.Builder()
                    .url(kisProps.getWsUrl())
                    .build();
            kisWebSocket = getOkHttpClient().newWebSocket(request, new KisWebSocketListener());
            log.info("KIS WebSocket connecting to {}", kisProps.getWsUrl());
            return true;
        } catch (Exception e) {
            log.error("Failed to connect to KIS WebSocket: {}", e.getMessage(), e);
            return false;
        }
    }

    // ─── Subscribe / Unsubscribe ──────────────────────────────────────────────

    public boolean subscribe(String stockCode) {
        subscribedCodes.add(stockCode);

        if (kisProps.isMockMode() || !kisProps.isConfigured()) {
            log.info("Mock mode: subscribed to {}", stockCode);
            return true;
        }

        if (kisWebSocket == null) {
            return connectKisWebSocket();
        }

        sendSubscribeMessage(stockCode);
        return true;
    }

    private void sendSubscribeMessage(String stockCode) {
        try {
            Map<String, Object> msg = new LinkedHashMap<>();
            msg.put("header", Map.of(
                    "approval_key",  approvalKey,
                    "custtype",      "P",
                    "tr_type",       "1",
                    "content-type",  "utf-8"
            ));
            msg.put("body", Map.of(
                    "input", Map.of(
                            "tr_id",  "H0STASP0",
                            "tr_key", stockCode
                    )
            ));
            String payload = objectMapper.writeValueAsString(msg);
            log.info("Sending subscribe for {}: {}", stockCode, payload);
            kisWebSocket.send(payload);
        } catch (Exception e) {
            log.error("Failed to send subscribe message for {}: {}", stockCode, e.getMessage());
        }
    }

    public void unsubscribe(String stockCode) {
        subscribedCodes.remove(stockCode);
    }

    public Set<String> getSubscribedCodes() {
        return Collections.unmodifiableSet(subscribedCodes);
    }

    public boolean isMockMode() {
        return mockOverride || kisProps.isMockMode() || !kisProps.isConfigured();
    }

    public boolean toggleMockOverride() {
        mockOverride = !mockOverride;
        return mockOverride;
    }

    public String getKisWsUrl() {
        return kisProps.getWsUrl();
    }

    // ─── KIS WebSocket Listener ───────────────────────────────────────────────

    private class KisWebSocketListener extends WebSocketListener {

        @Override
        public void onOpen(WebSocket webSocket, Response response) {
            log.info("KIS WebSocket opened (code={})", response.code());
            for (String code : subscribedCodes) {
                sendSubscribeMessage(code);
            }
        }

        @Override
        public void onMessage(WebSocket webSocket, String text) {
            log.debug("KIS WS recv: {}", text.length() > 200 ? text.substring(0, 200) : text);
            if (text.startsWith("{") && text.contains("\"PINGPONG\"")) {
                webSocket.send(text);
                log.debug("PINGPONG echoed");
                return;
            }
            handleKisMessage(text);
        }

        @Override
        public void onClosing(WebSocket webSocket, int code, String reason) {
            log.warn("KIS WebSocket closing: {} {}", code, reason);
            webSocket.close(1000, null);
        }

        @Override
        public void onClosed(WebSocket webSocket, int code, String reason) {
            log.warn("KIS WebSocket closed: {} {}", code, reason);
            kisWebSocket = null;
        }

        @Override
        public void onFailure(WebSocket webSocket, Throwable t, Response response) {
            String code = "N/A";
            String body = "N/A";
            if (response != null) {
                code = String.valueOf(response.code());
                try {
                    if (response.body() != null) body = response.body().string();
                } catch (Exception ignored) {}
            }
            log.error("KIS WebSocket failure (HTTP {}) body=[{}] exception=[{}] : {}", code, body, t.getClass().getName(), t.getMessage(), t);
            kisWebSocket = null;
        }
    }

    // ─── Diagnostics ──────────────────────────────────────────────────────────

    public Map<String, Object> diagnoseConnection() {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("wsUrl", kisProps.getWsUrl());
        result.put("baseUrl", kisProps.getBaseUrl());
        result.put("configured", kisProps.isConfigured());
        result.put("approvalKey", approvalKey != null ? approvalKey.substring(0, 8) + "..." : "null");

        String key = fetchApprovalKey();
        result.put("approvalKeyFetch", key != null ? "OK: " + key.substring(0, 8) + "..." : "FAIL");

        try {
            String httpUrl = kisProps.getWsUrl()
                    .replace("wss://", "https://")
                    .replace("ws://", "http://");
            Request req = new Request.Builder().url(httpUrl).get().build();
            try (Response resp = getOkHttpClient().newCall(req).execute()) {
                String body = resp.body() != null ? resp.body().string() : "(empty)";
                result.put("httpGetCode", resp.code());
                result.put("httpGetBody", body.length() > 500 ? body.substring(0, 500) : body);
            }
        } catch (Exception e) {
            result.put("httpGetError", e.getMessage());
        }
        return result;
    }

    // ─── Message Parsing ──────────────────────────────────────────────────────

    private void handleKisMessage(String message) {
        if (message.startsWith("{")) {
            log.info("KIS WS JSON: {}", message);
            return;
        }

        // Real-time: {type}|{trId}|{count}|{data^...}
        String[] parts = message.split("\\|", 4);
        if (parts.length < 4) return;
        String trId = parts[1];
        if (!"H0STASP0".equals(trId)) return;

        String[] fields = parts[3].split("\\^");
        if (fields.length < 45) {
            log.warn("H0STASP0 field count too short: {}", fields.length);
            return;
        }

        try {
            String stockCode = fields[0];
            String time      = fields[1];

            List<OrderBook.PriceLevel> asks = new ArrayList<>();
            List<OrderBook.PriceLevel> bids = new ArrayList<>();

            // ASKP1~10: idx 3~12 / ASKP_RSQN1~10: idx 23~32 (가격 0 제외)
            for (int i = 0; i < 10; i++) {
                long p = parseLong(fields[3 + i]);
                if (p > 0) asks.add(new OrderBook.PriceLevel(p, parseLong(fields[23 + i])));
            }
            // BIDP1~10: idx 13~22 / BIDP_RSQN1~10: idx 33~42 (가격 0 제외)
            for (int i = 0; i < 10; i++) {
                long p = parseLong(fields[13 + i]);
                if (p > 0) bids.add(new OrderBook.PriceLevel(p, parseLong(fields[33 + i])));
            }

            // 현재가: best ask(ASKP1) + best bid(BIDP1) 의 mid-price
            long askP1 = asks.isEmpty() ? 0 : asks.get(0).getPrice();
            long bidP1 = bids.isEmpty() ? 0 : bids.get(0).getPrice();
            long midPrice = (askP1 > 0 && bidP1 > 0) ? (askP1 + bidP1) / 2 : Math.max(askP1, bidP1);

            OrderBook ob = new OrderBook();
            ob.setStockCode(stockCode);
            ob.setTime(time);
            ob.setCurrentPrice(midPrice);
            ob.setAsks(asks);
            ob.setBids(bids);
            ob.setTotalAskQty(parseLong(fields[43]));
            ob.setTotalBidQty(parseLong(fields[44]));
            ob.setMock(false);

            messagingTemplate.convertAndSend("/topic/orderbook/" + stockCode, ob);
        } catch (Exception e) {
            log.error("Failed to parse KIS message: {}", e.getMessage());
        }
    }

    // ─── Mock Data ────────────────────────────────────────────────────────────

    private final Map<String, long[]> mockBasePrices = new ConcurrentHashMap<>();
    private final Random random = new Random();

    @Scheduled(fixedRate = 1000)
    public void publishMockData() {
        if (!isMockMode()) return;
        for (String code : subscribedCodes) {
            messagingTemplate.convertAndSend("/topic/orderbook/" + code, generateMock(code));
        }
    }

    private OrderBook generateMock(String stockCode) {
        long base = mockBasePrices.computeIfAbsent(stockCode, k -> {
            long[] arr = new long[1];
            arr[0] = 50000 + random.nextInt(50000);
            return arr;
        })[0];

        base = base + (long) ((random.nextDouble() - 0.5) * base * 0.015);
        base = Math.max(1000, base);
        mockBasePrices.get(stockCode)[0] = base;

        long tick = base > 50000 ? 100 : base > 10000 ? 50 : base > 5000 ? 10 : 5;

        List<OrderBook.PriceLevel> asks = new ArrayList<>();
        List<OrderBook.PriceLevel> bids = new ArrayList<>();
        for (int i = 0; i < 10; i++) {
            asks.add(new OrderBook.PriceLevel(roundToTick(base + tick * (i + 1), tick), 100L + random.nextInt(5000)));
            bids.add(new OrderBook.PriceLevel(roundToTick(base - tick * (i + 1), tick), 100L + random.nextInt(5000)));
        }

        OrderBook ob = new OrderBook();
        ob.setStockCode(stockCode);
        ob.setTime(LocalTime.now().format(DateTimeFormatter.ofPattern("HHmmss")));
        ob.setCurrentPrice(base);
        ob.setAsks(asks);
        ob.setBids(bids);
        ob.setTotalAskQty(asks.stream().mapToLong(OrderBook.PriceLevel::getQty).sum());
        ob.setTotalBidQty(bids.stream().mapToLong(OrderBook.PriceLevel::getQty).sum());
        ob.setMock(true);
        return ob;
    }

    private long roundToTick(long price, long tick) { return (price / tick) * tick; }

    private long parseLong(String s) {
        try { return Long.parseLong(s.trim()); } catch (NumberFormatException e) { return 0L; }
    }
}
