package com.ssafy.backend.domain.stock.dart;

import com.fasterxml.jackson.databind.JsonNode;
import com.ssafy.backend.global.config.DartProperties;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.net.URI;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.zip.ZipInputStream;
import javax.xml.parsers.DocumentBuilderFactory;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;

@Slf4j
@Component
@RequiredArgsConstructor
public class DartFinancialClient {
    private static final String CORP_CODE_PATH = "/corpCode.xml";
    private static final String FINANCIAL_STATEMENT_PATH = "/fnlttSinglAcntAll.json";
    private static final String STATUS_OK = "000";
    private static final String REPORT_CODE_ANNUAL = "11011";
    private static final String FS_DIV_CONSOLIDATED = "CFS";
    private static final String FS_DIV_SEPARATE = "OFS";

    private final DartProperties dartProperties;
    private final RestTemplate restTemplate;

    private final Map<String, String> corpCodeByStockCode = new HashMap<>();
    private LocalDate corpCodeLoadedAt;

    public Optional<BigDecimal> fetchOperatingProfitMargin(String stockCode) {
        if (!isConfigured()) {
            return Optional.empty();
        }

        String corpCode = resolveCorpCode(stockCode);
        if (!StringUtils.hasText(corpCode)) {
            return Optional.empty();
        }

        int currentYear = LocalDate.now().getYear();
        for (int year = currentYear; year >= currentYear - 2; year--) {
            Optional<BigDecimal> margin = requestOperatingProfitMargin(corpCode, year, FS_DIV_CONSOLIDATED);
            if (margin.isPresent()) {
                return margin;
            }
            margin = requestOperatingProfitMargin(corpCode, year, FS_DIV_SEPARATE);
            if (margin.isPresent()) {
                return margin;
            }
        }
        return Optional.empty();
    }

    public Map<Integer, BigDecimal> fetchAnnualRevenueSeries(String stockCode, int startYear, int endYear) {
        Map<Integer, BigDecimal> revenues = new LinkedHashMap<>();
        if (!isConfigured()) {
            return revenues;
        }

        String corpCode = resolveCorpCode(stockCode);
        if (!StringUtils.hasText(corpCode)) {
            return revenues;
        }

        for (int year = startYear; year <= endYear; year++) {
            Optional<BigDecimal> revenue = requestRevenue(corpCode, year, FS_DIV_CONSOLIDATED);
            if (revenue.isEmpty()) {
                revenue = requestRevenue(corpCode, year, FS_DIV_SEPARATE);
            }
            revenues.put(year, revenue.orElse(null));
        }
        return revenues;
    }

    private boolean isConfigured() {
        return dartProperties.isEnabled() && StringUtils.hasText(dartProperties.getApiKey()) && StringUtils.hasText(dartProperties.getBaseUrl());
    }

    private synchronized String resolveCorpCode(String stockCode) {
        if (!StringUtils.hasText(stockCode)) {
            return null;
        }

        LocalDate today = LocalDate.now();
        if (corpCodeLoadedAt == null || corpCodeLoadedAt.isBefore(today) || corpCodeByStockCode.isEmpty()) {
            loadCorpCodeMap();
        }
        return corpCodeByStockCode.get(stockCode.trim());
    }

    private void loadCorpCodeMap() {
        URI uri = UriComponentsBuilder
                .fromHttpUrl(dartProperties.getBaseUrl() + CORP_CODE_PATH)
                .queryParam("crtfc_key", dartProperties.getApiKey())
                .build(true)
                .toUri();

        try {
            byte[] payload = restTemplate.getForObject(uri, byte[].class);
            if (payload == null || payload.length == 0) {
                return;
            }
            Map<String, String> loaded = parseCorpCodeZip(payload);
            if (!loaded.isEmpty()) {
                corpCodeByStockCode.clear();
                corpCodeByStockCode.putAll(loaded);
                corpCodeLoadedAt = LocalDate.now();
            }
        } catch (RestClientException exception) {
            log.warn("Failed to load DART corp code map: {}", exception.getMessage());
        }
    }

    private Optional<BigDecimal> requestOperatingProfitMargin(String corpCode, int year, String fsDiv) {
        Optional<JsonNode> listOptional = requestFinancialStatementList(corpCode, year, fsDiv);
        if (listOptional.isEmpty()) {
            return Optional.empty();
        }

        JsonNode list = listOptional.get();
        BigDecimal operatingIncome = extractOperatingIncome(list);
        BigDecimal revenue = extractRevenue(list);
        if (operatingIncome == null || revenue == null || BigDecimal.ZERO.compareTo(revenue) == 0) {
            return Optional.empty();
        }

        return Optional.of(
                operatingIncome.multiply(BigDecimal.valueOf(100))
                        .divide(revenue, 4, java.math.RoundingMode.HALF_UP)
        );
    }

    private Optional<BigDecimal> requestRevenue(String corpCode, int year, String fsDiv) {
        Optional<JsonNode> listOptional = requestFinancialStatementList(corpCode, year, fsDiv);
        if (listOptional.isEmpty()) {
            return Optional.empty();
        }

        BigDecimal revenue = extractRevenue(listOptional.get());
        return revenue == null ? Optional.empty() : Optional.of(revenue);
    }

    private Optional<JsonNode> requestFinancialStatementList(String corpCode, int year, String fsDiv) {
        URI uri = UriComponentsBuilder
                .fromHttpUrl(dartProperties.getBaseUrl() + FINANCIAL_STATEMENT_PATH)
                .queryParam("crtfc_key", dartProperties.getApiKey())
                .queryParam("corp_code", corpCode)
                .queryParam("bsns_year", year)
                .queryParam("reprt_code", REPORT_CODE_ANNUAL)
                .queryParam("fs_div", fsDiv)
                .build(true)
                .toUri();

        JsonNode body;
        try {
            body = restTemplate.getForObject(uri, JsonNode.class);
        } catch (RestClientException exception) {
            log.warn("Failed to request DART financial statement for corpCode={}, year={}: {}",
                    corpCode, year, exception.getMessage());
            return Optional.empty();
        }

        if (body == null || !STATUS_OK.equals(body.path("status").asText())) {
            return Optional.empty();
        }

        JsonNode list = body.path("list");
        if (!list.isArray() || list.isEmpty()) {
            return Optional.empty();
        }
        return Optional.of(list);
    }

    private BigDecimal extractOperatingIncome(JsonNode list) {
        for (JsonNode row : list) {
            String accountName = row.path("account_nm").asText("");
            BigDecimal amount = parseAmount(row.path("thstrm_amount").asText(""));
            if (amount != null && isOperatingIncomeAccount(accountName)) {
                return amount;
            }
        }
        return null;
    }

    private BigDecimal extractRevenue(JsonNode list) {
        for (JsonNode row : list) {
            String accountName = row.path("account_nm").asText("");
            BigDecimal amount = parseAmount(row.path("thstrm_amount").asText(""));
            if (amount != null && isRevenueAccount(accountName)) {
                return amount;
            }
        }
        return null;
    }

    private Map<String, String> parseCorpCodeZip(byte[] payload) {
        Map<String, String> result = new HashMap<>();
        try (ZipInputStream zipInputStream = new ZipInputStream(new ByteArrayInputStream(payload))) {
            if (zipInputStream.getNextEntry() == null) {
                return result;
            }

            var documentBuilderFactory = DocumentBuilderFactory.newInstance();
            var documentBuilder = documentBuilderFactory.newDocumentBuilder();
            var document = documentBuilder.parse(zipInputStream);
            NodeList rows = document.getElementsByTagName("list");
            for (int i = 0; i < rows.getLength(); i++) {
                Element row = (Element) rows.item(i);
                String corpCode = readText(row, "corp_code");
                String stockCode = readText(row, "stock_code");
                if (StringUtils.hasText(corpCode) && StringUtils.hasText(stockCode)) {
                    result.put(stockCode.trim(), corpCode.trim());
                }
            }
        } catch (IOException | RuntimeException | org.xml.sax.SAXException | javax.xml.parsers.ParserConfigurationException exception) {
            log.warn("Failed to parse DART corp code payload: {}", exception.getMessage());
        }
        return result;
    }

    private String readText(Element parent, String tagName) {
        NodeList nodes = parent.getElementsByTagName(tagName);
        if (nodes.getLength() == 0 || nodes.item(0) == null) {
            return "";
        }
        return nodes.item(0).getTextContent();
    }

    private boolean isOperatingIncomeAccount(String accountName) {
        return accountName.contains("영업이익");
    }

    private boolean isRevenueAccount(String accountName) {
        return accountName.contains("매출액")
                || accountName.contains("영업수익")
                || accountName.contains("수익(매출액)");
    }

    private BigDecimal parseAmount(String raw) {
        if (!StringUtils.hasText(raw)) {
            return null;
        }
        String normalized = raw.replace(",", "").trim();
        if (normalized.isEmpty() || "-".equals(normalized)) {
            return null;
        }
        try {
            return new BigDecimal(normalized);
        } catch (NumberFormatException exception) {
            return null;
        }
    }
}
