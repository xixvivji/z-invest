package com.ssafy.backend.domain.stock.service;

import com.ssafy.backend.domain.stock.dto.ChartInterval;
import com.ssafy.backend.domain.stock.dto.StockChartResponse;
import com.ssafy.backend.domain.stock.dto.StockDetailResponse;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.dto.StockSearchResponse;
import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.repository.StockRepository;
import com.ssafy.backend.global.exception.NotFoundException;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StockService {
    private static final MarketType SERVICE_MARKET = MarketType.KOSPI;
    private static final int SEARCH_LIMIT = 20;

    private final StockRepository stockRepository;
    private final StockMarketDataService stockMarketDataService;

    public List<StockSearchResponse> search(String keyword) {
        String normalizedKeyword = normalizeKeyword(keyword);
        return stockRepository.searchByKeyword(SERVICE_MARKET, normalizedKeyword, PageRequest.of(0, SEARCH_LIMIT))
                .stream()
                .map(StockSearchResponse::from)
                .toList();
    }

    public StockDetailResponse getDetail(String stockCode) {
        Stock stock = getStock(stockCode);
        return StockDetailResponse.from(stock, stockMarketDataService.getCurrentPrice(stock));
    }

    public StockPriceResponse getCurrentPrice(String stockCode) {
        return stockMarketDataService.getCurrentPrice(getStock(stockCode));
    }

    public StockChartResponse getChart(String stockCode, ChartInterval interval, int count) {
        return stockMarketDataService.getChart(getStock(stockCode), interval, count);
    }

    private Stock getStock(String stockCode) {
        return stockRepository.findByCodeAndMarketAndActiveTrue(normalizeCode(stockCode), SERVICE_MARKET)
                .orElseThrow(() -> new NotFoundException("KOSPI 종목을 찾을 수 없습니다."));
    }

    private String normalizeKeyword(String keyword) {
        return keyword == null ? "" : keyword.trim();
    }

    private String normalizeCode(String stockCode) {
        return stockCode == null ? "" : stockCode.trim();
    }
}
