package com.ssafy.backend.domain.stock.dart;

import com.fasterxml.jackson.databind.JsonNode;
import com.ssafy.backend.global.config.DartProperties;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.net.URI;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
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

    public List<AnnualRevenue> fetchAnnualRevenues(String stockCode, int startYear, int endYear) {
        if (!isConfigured()) {
            return List.of();
        }

        String corpCode = resolveCorpCode(stockCode);
        if (!StringUtils.hasText(corpCode)) {
            return List.of();
        }

        List<AnnualRevenue> revenues = new ArrayList<>();
        for (int year = startYear; year <= endYear; year++) {
            Optional<BigDecimal> revenue = requestAnnualRevenue(corpCode, year, FS_DIV_CONSOLIDATED);
            if (revenue.isEmpty()) {
                revenue = requestAnnualRevenue(corpCode, year, FS_DIV_SEPARATE);
            }
            if (revenue.isPresent()) {
                revenues.add(new AnnualRevenue(year, revenue.get().longValue()));
            }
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
        JsonNode list = requestFinancialStatementList(corpCode, year, fsDiv);
        if (list == null) {
            return Optional.empty();
        }

        BigDecimal operatingIncome = null;
        BigDecimal revenue = null;
        for (JsonNode row : list) {
            String accountName = row.path("account_nm").asText("");
            BigDecimal amount = parseAmount(row.path("thstrm_amount").asText(""));
            if (amount == null) {
                continue;
            }
            if (operatingIncome == null && isOperatingIncomeAccount(row, accountName)) {
                operatingIncome = amount;
            }
            if (revenue == null && isRevenueAccount(row, accountName)) {
                revenue = amount;
            }
        }

        if (operatingIncome == null || revenue == null || BigDecimal.ZERO.compareTo(revenue) == 0) {
            return Optional.empty();
        }

        return Optional.of(
                operatingIncome.multiply(BigDecimal.valueOf(100))
                        .divide(revenue, 4, java.math.RoundingMode.HALF_UP)
        );
    }

    private Optional<BigDecimal> requestAnnualRevenue(String corpCode, int year, String fsDiv) {
        JsonNode list = requestFinancialStatementList(corpCode, year, fsDiv);
        if (list == null) {
            return Optional.empty();
        }

        for (JsonNode row : list) {
            String accountName = row.path("account_nm").asText("");
            BigDecimal amount = parseAmount(row.path("thstrm_amount").asText(""));
            if (amount == null || !isRevenueAccount(row, accountName)) {
                continue;
            }
            return Optional.of(amount);
        }
        return Optional.empty();
    }

    private JsonNode requestFinancialStatementList(String corpCode, int year, String fsDiv) {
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
            return null;
        }

        if (body == null || !STATUS_OK.equals(body.path("status").asText())) {
            return null;
        }

        JsonNode list = body.path("list");
        if (!list.isArray() || list.isEmpty()) {
            return null;
        }
        return list;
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

    private boolean isOperatingIncomeAccount(JsonNode row, String accountName) {
        return containsAny(accountName, "영업이익")
                || containsAny(row.path("account_id").asText(""),
                "dart_OperatingIncomeLoss",
                "ifrs-full_ProfitLossFromOperatingActivities",
                "ifrs_ProfitLossFromOperatingActivities");
    }

    private boolean isRevenueAccount(JsonNode row, String accountName) {
        String accountId = row.path("account_id").asText("");
        String detailName = row.path("account_detail").asText("");

        if (containsAny(accountId,
                "ifrs-full_Revenue",
                "ifrs_Revenue",
                "dart_Revenue",
                "dart_SalesRevenue",
                "dart_InsuranceRevenue",
                "dart_PremiumRevenue",
                "dart_InterestRevenueOperatingRevenue",
                "dart_FeeCommissionRevenue")) {
            return true;
        }

        return containsAny(accountName,
                "매출액",
                "영업수익",
                "순영업수익",
                "보험영업수익",
                "이자수익",
                "수수료수익",
                "수익(매출액)")
                || containsAny(detailName,
                "매출액",
                "영업수익",
                "순영업수익",
                "보험영업수익",
                "이자수익",
                "수수료수익");
    }

    private boolean containsAny(String value, String... candidates) {
        if (!StringUtils.hasText(value)) {
            return false;
        }
        for (String candidate : candidates) {
            if (value.contains(candidate)) {
                return true;
            }
        }
        return false;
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

    public record AnnualRevenue(
            int year,
            long revenue
    ) {
    }
}
