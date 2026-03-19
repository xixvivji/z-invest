package com.ssafy.backend.domain.stock.service;

import com.ssafy.backend.domain.stock.dto.StockMasterImportResponse;
import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.repository.StockRepository;
import com.ssafy.backend.global.config.StockMasterProperties;
import com.ssafy.backend.global.exception.BadRequestException;
import com.ssafy.backend.global.exception.ServiceUnavailableException;
import java.io.IOException;
import java.nio.charset.Charset;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

@Service
@RequiredArgsConstructor
public class StockMasterImportService {
    private static final String CLASSPATH_SOURCE = "stocks/kospi-master.csv";
    private static final Pattern TABLE_ROW_PATTERN = Pattern.compile("<tr[^>]*>(.*?)</tr>", Pattern.CASE_INSENSITIVE | Pattern.DOTALL);
    private static final Pattern TABLE_CELL_PATTERN = Pattern.compile("<(th|td)[^>]*>(.*?)</(th|td)>", Pattern.CASE_INSENSITIVE | Pattern.DOTALL);
    private static final Pattern TAG_PATTERN = Pattern.compile("<[^>]+>", Pattern.DOTALL);

    private final StockRepository stockRepository;
    private final StockMasterProperties stockMasterProperties;
    private final RestTemplate restTemplate;

    @Transactional
    public StockMasterImportResponse importKospiMaster() {
        String sourceBody = loadSource();
        String source = resolveSourceType();
        List<StockCsvRow> rows = deduplicateRows(parseRows(sourceBody));
        if (rows.isEmpty()) {
            throw new BadRequestException("Stock master source is empty or missing required columns.");
        }

        Map<String, Stock> existingByCode = new HashMap<>();
        for (Stock stock : stockRepository.findAllByMarket(MarketType.KOSPI)) {
            existingByCode.put(stock.getCode(), stock);
        }

        List<Stock> saveTargets = new ArrayList<>();
        Set<String> importedCodes = new HashSet<>();
        int inserted = 0;
        int updated = 0;

        for (StockCsvRow row : rows) {
            importedCodes.add(row.code());
            Stock existing = existingByCode.get(row.code());
            if (existing == null) {
                Stock created = Stock.builder()
                        .code(row.code())
                        .name(row.name())
                        .market(MarketType.KOSPI)
                        .sector(row.sector())
                        .active(true)
                        .build();
                saveTargets.add(created);
                existingByCode.put(row.code(), created);
                inserted++;
                continue;
            }

            boolean changed = false;
            if (!row.name().equals(existing.getName())) {
                existing.setName(row.name());
                changed = true;
            }
            if (!row.sector().equals(existing.getSector())) {
                existing.setSector(row.sector());
                changed = true;
            }
            if (!existing.isActive()) {
                existing.setActive(true);
                changed = true;
            }
            if (changed) {
                saveTargets.add(existing);
                updated++;
            }
        }

        int deactivated = 0;
        for (Stock stock : existingByCode.values()) {
            if (!importedCodes.contains(stock.getCode()) && stock.isActive()) {
                stock.setActive(false);
                saveTargets.add(stock);
                deactivated++;
            }
        }

        if (!saveTargets.isEmpty()) {
            stockRepository.saveAll(saveTargets);
        }

        return StockMasterImportResponse.builder()
                .market(MarketType.KOSPI.name())
                .source(source)
                .processed(rows.size())
                .inserted(inserted)
                .updated(updated)
                .deactivated(deactivated)
                .executedAt(LocalDateTime.now())
                .build();
    }

    private String resolveSourceType() {
        if (StringUtils.hasText(stockMasterProperties.getLocalPath())) {
            return "LOCAL_FILE";
        }
        ClassPathResource classPathResource = new ClassPathResource(CLASSPATH_SOURCE);
        if (classPathResource.exists()) {
            return "CLASSPATH_CSV";
        }
        return "REMOTE_DOWNLOAD";
    }

    private String loadSource() {
        if (StringUtils.hasText(stockMasterProperties.getLocalPath())) {
            return readLocalFile(Path.of(stockMasterProperties.getLocalPath()));
        }

        ClassPathResource classPathResource = new ClassPathResource(CLASSPATH_SOURCE);
        if (classPathResource.exists()) {
            try {
                return classPathResource.getContentAsString(Charset.forName(stockMasterProperties.getCharset()));
            } catch (IOException exception) {
                throw new ServiceUnavailableException("Failed to read classpath stock master file.");
            }
        }

        try {
            return downloadSource(stockMasterProperties.getKospiSourceUrl());
        } catch (RestClientException exception) {
            if (StringUtils.hasText(stockMasterProperties.getKospiFallbackSourceUrl())) {
                try {
                    return downloadSource(stockMasterProperties.getKospiFallbackSourceUrl());
                } catch (RestClientException ignored) {
                    throw new ServiceUnavailableException("Failed to download KOSPI stock master source.");
                }
            }
            throw new ServiceUnavailableException("Failed to download KOSPI stock master source.");
        }
    }

    private String downloadSource(String sourceUrl) {
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.USER_AGENT, stockMasterProperties.getUserAgent());
        headers.set(HttpHeaders.REFERER, stockMasterProperties.getReferer());
        headers.set(HttpHeaders.ACCEPT_LANGUAGE, stockMasterProperties.getAcceptLanguage());
        headers.set(HttpHeaders.ACCEPT, "text/csv,application/vnd.ms-excel,text/plain,*/*");
        headers.set(HttpHeaders.CACHE_CONTROL, "no-cache");

        ResponseEntity<byte[]> response = restTemplate.exchange(
                sourceUrl,
                HttpMethod.GET,
                new HttpEntity<>(headers),
                byte[].class
        );
        byte[] body = response.getBody();
        if (body == null || body.length == 0) {
            throw new ServiceUnavailableException("Stock master source is empty.");
        }
        return new String(body, Charset.forName(stockMasterProperties.getCharset()));
    }

    private String readLocalFile(Path path) {
        try {
            return Files.readString(path, Charset.forName(stockMasterProperties.getCharset()));
        } catch (IOException exception) {
            throw new ServiceUnavailableException("Failed to read local stock master file.");
        }
    }

    private List<StockCsvRow> parseRows(String sourceBody) {
        String normalized = sourceBody.replace("\r\n", "\n").replace('\r', '\n');
        return normalized.toLowerCase().contains("<table")
                ? parseHtmlTableRows(normalized)
                : parseDelimitedRows(normalized);
    }

    private List<StockCsvRow> parseDelimitedRows(String sourceBody) {
        String[] lines = sourceBody.split("\n");
        if (lines.length < 2) {
            return List.of();
        }

        List<String> headers = parseCsvLine(lines[0]);
        return parseDataRows(headers, lines, 1, false);
    }

    private List<StockCsvRow> parseHtmlTableRows(String sourceBody) {
        List<List<String>> rows = new ArrayList<>();
        Matcher rowMatcher = TABLE_ROW_PATTERN.matcher(sourceBody);
        while (rowMatcher.find()) {
            String rowHtml = rowMatcher.group(1);
            List<String> columns = new ArrayList<>();
            Matcher cellMatcher = TABLE_CELL_PATTERN.matcher(rowHtml);
            while (cellMatcher.find()) {
                columns.add(cleanHtmlText(cellMatcher.group(2)));
            }
            if (!columns.isEmpty()) {
                rows.add(columns);
            }
        }

        if (rows.size() < 2) {
            return List.of();
        }

        List<String> headers = rows.get(0);
        String[] lines = rows.stream()
                .skip(1)
                .map(columns -> String.join(",", columns))
                .toArray(String[]::new);
        return parseDataRows(headers, lines, 0, true);
    }

    private List<StockCsvRow> parseDataRows(List<String> headers, String[] lines, int startIndex, boolean preSplit) {
        int codeIndex = findHeaderIndex(headers, "종목코드", "단축코드", "symbol", "code");
        int nameIndex = findHeaderIndex(headers, "회사명", "종목명", "한글종목명", "name");
        int sectorIndex = findHeaderIndex(headers, "업종", "sector", "industry");
        if (codeIndex < 0 || nameIndex < 0) {
            throw new BadRequestException("Stock master source is missing required columns.");
        }

        List<StockCsvRow> parsedRows = new ArrayList<>();
        for (int i = startIndex; i < lines.length; i++) {
            String line = lines[i].trim();
            if (!StringUtils.hasText(line)) {
                continue;
            }
            List<String> columns = preSplit ? List.of(line.split(",", -1)) : parseCsvLine(line);
            if (columns.size() <= Math.max(codeIndex, nameIndex)) {
                continue;
            }

            String code = normalizeCode(columns.get(codeIndex));
            String name = columns.get(nameIndex).trim();
            String sector = sectorIndex >= 0 && columns.size() > sectorIndex ? columns.get(sectorIndex).trim() : "Unknown";
            if (!StringUtils.hasText(code) || !StringUtils.hasText(name)) {
                continue;
            }
            parsedRows.add(new StockCsvRow(code, name, StringUtils.hasText(sector) ? sector : "Unknown"));
        }
        return parsedRows;
    }

    private List<StockCsvRow> deduplicateRows(List<StockCsvRow> rows) {
        Map<String, StockCsvRow> uniqueRows = new LinkedHashMap<>();
        for (StockCsvRow row : rows) {
            uniqueRows.put(row.code(), row);
        }
        return new ArrayList<>(uniqueRows.values());
    }

    private int findHeaderIndex(List<String> headers, String... candidates) {
        for (int i = 0; i < headers.size(); i++) {
            String header = normalizeHeader(headers.get(i));
            for (String candidate : candidates) {
                if (header.equals(normalizeHeader(candidate))) {
                    return i;
                }
            }
        }
        return -1;
    }

    private String normalizeHeader(String raw) {
        return raw == null ? "" : raw.replace("\uFEFF", "").replace(" ", "").trim().toLowerCase();
    }

    private List<String> parseCsvLine(String line) {
        List<String> values = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        boolean inQuotes = false;

        for (int i = 0; i < line.length(); i++) {
            char ch = line.charAt(i);
            if (ch == '"') {
                if (inQuotes && i + 1 < line.length() && line.charAt(i + 1) == '"') {
                    current.append('"');
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
                continue;
            }
            if (ch == ',' && !inQuotes) {
                values.add(current.toString().trim());
                current.setLength(0);
                continue;
            }
            current.append(ch);
        }

        values.add(current.toString().trim());
        return values;
    }

    private String cleanHtmlText(String raw) {
        String withoutTags = TAG_PATTERN.matcher(raw).replaceAll(" ");
        return withoutTags
                .replace("&nbsp;", " ")
                .replace("&amp;", "&")
                .replace("&#39;", "'")
                .replace("&quot;", "\"")
                .trim();
    }

    private String normalizeCode(String raw) {
        String digitsOnly = raw.replaceAll("[^0-9]", "");
        if (!StringUtils.hasText(digitsOnly)) {
            return "";
        }
        return String.format("%06d", Long.parseLong(digitsOnly));
    }

    private record StockCsvRow(String code, String name, String sector) {
    }
}
