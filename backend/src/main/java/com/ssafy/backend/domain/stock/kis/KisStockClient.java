package com.ssafy.backend.domain.stock.kis;

import com.fasterxml.jackson.databind.JsonNode;
import com.ssafy.backend.domain.stock.dto.ChartInterval;
import com.ssafy.backend.domain.stock.dto.StockCandleResponse;
import com.ssafy.backend.domain.stock.dto.StockChartResponse;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.support.StockChartAggregation;
import com.ssafy.backend.global.config.KisProperties;
import com.ssafy.backend.global.exception.ServiceUnavailableException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

@Component
@RequiredArgsConstructor
public class KisStockClient {
    private static final String MARKET_CODE = "J";
    private static final String CURRENT_PRICE_PATH = "/uapi/domestic-stock/v1/quotations/inquire-price";
    private static final String DAILY_CHART_PATH = "/uapi/domestic-stock/v1/quotations/inquire-daily-itemchartprice";
    private static final String DEFAULT_INTRADAY_PATH = "/uapi/domestic-stock/v1/quotations/inquire-time-itemchartprice";
    private static final String DEFAULT_QUOTE_TR_ID = "FHKST01010100";
    private static final String DEFAULT_DAILY_CHART_TR_ID = "FHKST03010100";
    private static final String DEFAULT_MINUTE_CHART_TR_ID = "FHKST03010230";
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd");
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HHmmss");
    private static final int DAILY_PAGE_SIZE = 100;
    private static final int MINUTE_PAGE_SIZE = 120;
    private static final int MINUTES_PER_TRADING_DAY = 390;

    private final KisProperties kisProperties;
    private final KisTokenService kisTokenService;
    private final RestTemplate restTemplate;

    public StockPriceResponse getCurrentPrice(Stock stock) {
        JsonNode output = requestCurrentPrice(stock.getCode()).path("output");
        long changePrice = longValue(output, "prdy_vrss");
        return StockPriceResponse.builder()
                .code(stock.getCode())
                .name(stock.getName())
                .currentPrice(longValue(output, "stck_prpr"))
                .changePrice(changePrice)
                .changeDirection(resolveDirection(changePrice))
                .changeRate(doubleValue(output, "prdy_ctrt"))
                .openPrice(longValue(output, "stck_oprc"))
                .highPrice(longValue(output, "stck_hgpr"))
                .lowPrice(longValue(output, "stck_lwpr"))
                .previousClosePrice(longValue(output, "stck_sdpr"))
                .volume(longValue(output, "acml_vol"))
                .tradingValue(longValue(output, "acml_tr_pbmn"))
                .foreignNetBuyQuantity(longValue(output, "frgn_ntby_qty"))
                .institutionNetBuyQuantity(longValue(output, "orgn_ntby_qty"))
                .marketCap(longValue(output, "hts_avls"))
                .per(doubleValue(output, "per"))
                .pbr(doubleValue(output, "pbr"))
                .eps(longValue(output, "eps"))
                .bps(longValue(output, "bps"))
                .fiftyTwoWeekHighPrice(longValue(output, "w52_hgpr"))
                .fiftyTwoWeekLowPrice(longValue(output, "w52_lwpr"))
                .source("KIS")
                .asOf(LocalDateTime.now())
                .build();
    }

    public StockChartResponse getChart(Stock stock, ChartInterval interval, int count) {
        int safeCount = Math.max(1, count);
        List<StockCandleResponse> candles = switch (interval) {
            case ONE_MINUTE -> trimToCount(
                    requestMinuteCandles(stock.getCode(), clampMinuteCount(safeCount)),
                    safeCount
            );
            case FIVE_MINUTE, FIFTEEN_MINUTE -> trimToCount(
                    StockChartAggregation.aggregate(
                            requestMinuteCandles(stock.getCode(), clampMinuteCount(safeCount * interval.minuteStep())),
                            interval
                    ),
                    safeCount
            );
            case DAILY -> trimToCount(
                    requestDailyCandles(stock.getCode(), clampDailyCount(safeCount)),
                    safeCount
            );
            case WEEKLY -> trimToCount(
                    StockChartAggregation.aggregate(
                            requestDailyCandles(stock.getCode(), clampDailyCount(safeCount * 7)),
                            interval
                    ),
                    safeCount
            );
            case MONTHLY -> trimToCount(
                    StockChartAggregation.aggregate(
                            requestDailyCandles(stock.getCode(), clampDailyCount(safeCount * 31)),
                            interval
                    ),
                    safeCount
            );
        };

        return StockChartResponse.builder()
                .code(stock.getCode())
                .name(stock.getName())
                .market(stock.getMarket().name())
                .interval(interval)
                .requestedCount(safeCount)
                .candleCount(candles.size())
                .source("KIS")
                .firstCandleAt(candles.isEmpty() ? null : candles.get(0).getTimestamp().toString())
                .lastCandleAt(candles.isEmpty() ? null : candles.get(candles.size() - 1).getTimestamp().toString())
                .candles(candles)
                .build();
    }

    private JsonNode requestCurrentPrice(String stockCode) {
        String uri = UriComponentsBuilder.fromHttpUrl(kisProperties.getBaseUrl() + CURRENT_PRICE_PATH)
                .queryParam("fid_cond_mrkt_div_code", MARKET_CODE)
                .queryParam("fid_input_iscd", stockCode)
                .toUriString();
        return exchange(uri, resolveQuoteTrId());
    }

    private List<StockCandleResponse> requestDailyCandles(String stockCode, int count) {
        LocalDate targetStartDate = LocalDate.now().minusYears(2);
        LocalDate cursorEndDate = LocalDate.now();
        Map<LocalDate, StockCandleResponse> uniqueCandles = new LinkedHashMap<>();

        while (uniqueCandles.size() < count && !cursorEndDate.isBefore(targetStartDate)) {
            List<StockCandleResponse> page = requestDailyCandlesPage(stockCode, targetStartDate, cursorEndDate);
            if (page.isEmpty()) {
                break;
            }

            LocalDate oldestDateInPage = null;
            for (StockCandleResponse candle : page) {
                LocalDate tradeDate = candle.getTimestamp().toLocalDate();
                uniqueCandles.putIfAbsent(tradeDate, candle);
                if (oldestDateInPage == null || tradeDate.isBefore(oldestDateInPage)) {
                    oldestDateInPage = tradeDate;
                }
                if (uniqueCandles.size() >= count) {
                    break;
                }
            }

            if (oldestDateInPage == null) {
                break;
            }
            if (page.size() < DAILY_PAGE_SIZE || !oldestDateInPage.isAfter(targetStartDate)) {
                break;
            }
            cursorEndDate = oldestDateInPage.minusDays(1);
        }

        List<StockCandleResponse> candles = new ArrayList<>(uniqueCandles.values());
        candles.sort((left, right) -> left.getTimestamp().compareTo(right.getTimestamp()));
        return candles.size() > count ? new ArrayList<>(candles.subList(candles.size() - count, candles.size())) : candles;
    }

    private List<StockCandleResponse> requestDailyCandlesPage(String stockCode, LocalDate startDate, LocalDate endDate) {
        String uri = UriComponentsBuilder.fromHttpUrl(kisProperties.getBaseUrl() + DAILY_CHART_PATH)
                .queryParam("fid_cond_mrkt_div_code", MARKET_CODE)
                .queryParam("fid_input_iscd", stockCode)
                .queryParam("fid_input_date_1", startDate.format(DATE_FORMATTER))
                .queryParam("fid_input_date_2", endDate.format(DATE_FORMATTER))
                .queryParam("fid_period_div_code", "D")
                .queryParam("fid_org_adj_prc", "1")
                .toUriString();

        JsonNode body = exchange(uri, resolveDailyChartTrId());
        return parseDailyCandles(body.path("output2"), DAILY_PAGE_SIZE);
    }

    private List<StockCandleResponse> requestMinuteCandles(String stockCode, int count) {
        Map<LocalDateTime, StockCandleResponse> uniqueCandles = new LinkedHashMap<>();
        LocalDate cursorDate = LocalDate.now();
        LocalDate targetStartDate = cursorDate.minusDays(30);

        while (uniqueCandles.size() < count && !cursorDate.isBefore(targetStartDate)) {
            LocalDateTime cursorDateTime = cursorDate.atTime(15, 30);
            LocalDateTime dayStartDateTime = cursorDate.atTime(9, 0);

            while (uniqueCandles.size() < count && !cursorDateTime.isBefore(dayStartDateTime)) {
                List<StockCandleResponse> page = requestMinuteCandlesPage(stockCode, cursorDate, cursorDateTime);
                if (page.isEmpty()) {
                    break;
                }

                LocalDateTime oldestDateTimeInPage = null;
                for (StockCandleResponse candle : page) {
                    LocalDateTime candleTime = candle.getTimestamp();
                    uniqueCandles.putIfAbsent(candleTime, candle);
                    if (oldestDateTimeInPage == null || candleTime.isBefore(oldestDateTimeInPage)) {
                        oldestDateTimeInPage = candleTime;
                    }
                    if (uniqueCandles.size() >= count) {
                        break;
                    }
                }

                if (oldestDateTimeInPage == null || oldestDateTimeInPage.equals(cursorDateTime)) {
                    break;
                }
                if (page.size() < MINUTE_PAGE_SIZE || !oldestDateTimeInPage.isAfter(dayStartDateTime)) {
                    break;
                }
                cursorDateTime = oldestDateTimeInPage.minusMinutes(1);
            }

            cursorDate = cursorDate.minusDays(1);
        }

        List<StockCandleResponse> candles = new ArrayList<>(uniqueCandles.values());
        candles.sort((left, right) -> left.getTimestamp().compareTo(right.getTimestamp()));
        return candles.size() > count ? new ArrayList<>(candles.subList(candles.size() - count, candles.size())) : candles;
    }

    private List<StockCandleResponse> requestMinuteCandlesPage(String stockCode, LocalDate tradeDate, LocalDateTime endDateTime) {
        String intradayPath = StringUtils.hasText(kisProperties.getPathIntraday())
                ? kisProperties.getPathIntraday()
                : DEFAULT_INTRADAY_PATH;

        String uri = UriComponentsBuilder.fromHttpUrl(kisProperties.getBaseUrl() + intradayPath)
                .queryParam("fid_etc_cls_code", "")
                .queryParam("fid_cond_mrkt_div_code", MARKET_CODE)
                .queryParam("fid_input_iscd", stockCode)
                .queryParam("fid_input_date_1", tradeDate.format(DATE_FORMATTER))
                .queryParam("fid_input_date_2", tradeDate.format(DATE_FORMATTER))
                .queryParam("fid_input_hour_1", endDateTime.toLocalTime().format(TIME_FORMATTER))
                .queryParam("fid_pw_data_incu_yn", "Y")
                .queryParam("fid_fake_tick_incu_yn", "N")
                .toUriString();

        JsonNode body = exchange(uri, resolveMinuteChartTrId());
        JsonNode outputs = body.path("output2");
        if (!outputs.isArray() || outputs.isEmpty()) {
            outputs = body.path("output1");
        }
        return parseMinuteCandles(outputs, MINUTE_PAGE_SIZE);
    }

    private JsonNode exchange(String uri, String trId) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(kisTokenService.getAccessToken());
        headers.set("appkey", kisProperties.getAppKey());
        headers.set("appsecret", kisProperties.getAppSecret());
        headers.set("tr_id", trId);
        headers.set("custtype", "P");

        ResponseEntity<JsonNode> response;
        try {
            response = restTemplate.exchange(
                    uri,
                    HttpMethod.GET,
                    new HttpEntity<>(headers),
                    JsonNode.class
            );
        } catch (HttpStatusCodeException exception) {
            String body = exception.getResponseBodyAsString();
            throw new ServiceUnavailableException(
                    StringUtils.hasText(body) ? body : "KIS request failed with status " + exception.getStatusCode().value()
            );
        } catch (RestClientException exception) {
            throw new ServiceUnavailableException("Failed to request KIS stock data.");
        }

        JsonNode body = response.getBody();
        if (body == null) {
            throw new ServiceUnavailableException("KIS response is empty.");
        }
        if (!"0".equals(body.path("rt_cd").asText("0"))) {
            throw new ServiceUnavailableException(body.path("msg1").asText("KIS request failed."));
        }
        return body;
    }

    private String resolveQuoteTrId() {
        return StringUtils.hasText(kisProperties.getTrIdQuote())
                ? kisProperties.getTrIdQuote()
                : DEFAULT_QUOTE_TR_ID;
    }

    private String resolveDailyChartTrId() {
        return StringUtils.hasText(kisProperties.getTrId())
                ? kisProperties.getTrId()
                : DEFAULT_DAILY_CHART_TR_ID;
    }

    private String resolveMinuteChartTrId() {
        return StringUtils.hasText(kisProperties.getTrIdIntradayDaily())
                ? kisProperties.getTrIdIntradayDaily()
                : DEFAULT_MINUTE_CHART_TR_ID;
    }

    private int clampDailyCount(int count) {
        return Math.max(1, Math.min(count, 600));
    }

    private int clampMinuteCount(int count) {
        return Math.max(1, Math.min(count, MINUTES_PER_TRADING_DAY * 30));
    }

    private List<StockCandleResponse> trimToCount(List<StockCandleResponse> candles, int count) {
        if (candles.size() <= count) {
            return candles;
        }
        return new ArrayList<>(candles.subList(candles.size() - count, candles.size()));
    }

    private List<StockCandleResponse> parseDailyCandles(JsonNode output, int limit) {
        List<StockCandleResponse> candles = new ArrayList<>();
        if (!output.isArray()) {
            return candles;
        }

        for (JsonNode item : output) {
            if (candles.size() >= limit) {
                break;
            }
            candles.add(StockCandleResponse.builder()
                    .timestamp(parseDailyTimestamp(item.path("stck_bsop_date").asText()))
                    .openPrice(longValue(item, "stck_oprc"))
                    .highPrice(longValue(item, "stck_hgpr"))
                    .lowPrice(longValue(item, "stck_lwpr"))
                    .closePrice(longValue(item, "stck_clpr"))
                    .volume(longValue(item, "acml_vol"))
                    .build());
        }

        Collections.reverse(candles);
        return candles;
    }

    private List<StockCandleResponse> parseMinuteCandles(JsonNode output, int limit) {
        List<StockCandleResponse> candles = new ArrayList<>();
        if (!output.isArray()) {
            return candles;
        }

        for (JsonNode item : output) {
            if (candles.size() >= limit) {
                break;
            }
            candles.add(StockCandleResponse.builder()
                    .timestamp(parseMinuteTimestamp(item.path("stck_bsop_date").asText(), item.path("stck_cntg_hour").asText()))
                    .openPrice(longValue(item, "stck_oprc"))
                    .highPrice(longValue(item, "stck_hgpr"))
                    .lowPrice(longValue(item, "stck_lwpr"))
                    .closePrice(longValue(item, "stck_prpr"))
                    .volume(readMinuteVolume(item))
                    .build());
        }

        Collections.reverse(candles);
        return candles;
    }

    private long readMinuteVolume(JsonNode item) {
        long volume = longValue(item, "cntg_vol");
        if (volume == 0L) {
            volume = longValue(item, "acml_vol");
        }
        return volume;
    }

    private String resolveDirection(long changePrice) {
        if (changePrice > 0) {
            return "UP";
        }
        if (changePrice < 0) {
            return "DOWN";
        }
        return "FLAT";
    }

    private LocalDateTime parseDailyTimestamp(String date) {
        if (!StringUtils.hasText(date) || date.length() != 8) {
            return LocalDateTime.now();
        }
        return LocalDate.parse(date, DATE_FORMATTER).atStartOfDay();
    }

    private LocalDateTime parseMinuteTimestamp(String date, String time) {
        if (!StringUtils.hasText(date) || date.length() != 8) {
            return LocalDateTime.now();
        }
        String safeTime = StringUtils.hasText(time) && time.length() == 6 ? time : "090000";
        return LocalDate.parse(date, DATE_FORMATTER)
                .atTime(LocalTime.parse(safeTime, TIME_FORMATTER));
    }

    private long longValue(JsonNode node, String fieldName) {
        String value = normalizeNumericText(node.path(fieldName).asText("0"));
        if (!StringUtils.hasText(value)) {
            return 0L;
        }
        try {
            return Long.parseLong(value);
        } catch (NumberFormatException exception) {
            return 0L;
        }
    }

    private double doubleValue(JsonNode node, String fieldName) {
        String value = normalizeNumericText(node.path(fieldName).asText("0"));
        if (!StringUtils.hasText(value)) {
            return 0.0;
        }
        try {
            return Double.parseDouble(value);
        } catch (NumberFormatException exception) {
            return 0.0;
        }
    }

    private String normalizeNumericText(String rawValue) {
        if (!StringUtils.hasText(rawValue)) {
            return "";
        }
        return rawValue
                .trim()
                .replace(",", "")
                .replace("\u2212", "-")
                .replace("\u2013", "-")
                .replace("\u2014", "-")
                .replace("\uFE63", "-")
                .replace("\uFF0D", "-")
                .replaceAll("\\s+", "");
    }
}
