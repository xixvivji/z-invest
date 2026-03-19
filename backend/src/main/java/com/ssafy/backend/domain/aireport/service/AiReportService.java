package com.ssafy.backend.domain.aireport.service;

import com.ssafy.backend.domain.aireport.client.AiReportClient;
import com.ssafy.backend.domain.aireport.client.AiReportClient.ShortformGenerateRequest;
import com.ssafy.backend.domain.aireport.client.AiReportClient.StockDetailGenerateRequest;
import com.ssafy.backend.domain.aireport.client.AiReportClient.TradeGenerateRequest;
import com.ssafy.backend.domain.aireport.dto.ShortformReportResponse;
import com.ssafy.backend.domain.aireport.dto.StockDetailReportResponse;
import com.ssafy.backend.domain.aireport.dto.TradeReportRequest;
import com.ssafy.backend.domain.aireport.dto.TradeReportResponse;
import com.ssafy.backend.domain.shortform.entity.Shortform;
import com.ssafy.backend.domain.shortform.entity.ShortformStock;
import com.ssafy.backend.domain.shortform.entity.enums.ShortformStatus;
import com.ssafy.backend.domain.shortform.repository.ShortformRepository;
import com.ssafy.backend.domain.shortform.repository.ShortformStockRepository;
import com.ssafy.backend.domain.stock.dto.StockDetailResponse;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.service.StockService;
import com.ssafy.backend.global.exception.NotFoundException;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AiReportService {
    private final AiReportClient aiReportClient;
    private final StockService stockService;
    private final ShortformRepository shortformRepository;
    private final ShortformStockRepository shortformStockRepository;

    public TradeReportResponse generateTradeReport(TradeReportRequest request) {
        StockDetailResponse detail = stockService.getDetail(request.stockCode());
        StockPriceResponse price = stockService.getCurrentPrice(request.stockCode());

        return aiReportClient.generateTradeReport(
                new TradeGenerateRequest(
                        detail.getCode(),
                        detail.getName(),
                        request.tradeMode().trim().toLowerCase(Locale.ROOT),
                        price.getCurrentPrice(),
                        request.orderPrice(),
                        request.quantity(),
                        request.holdingRatio(),
                        price.getChangeRate(),
                        request.forceRefresh()
                )
        );
    }

    public ShortformReportResponse getShortformReport(String shortformId, boolean forceRefresh) {
        Shortform shortform = shortformRepository.findById(shortformId)
                .orElseThrow(() -> new NotFoundException("Shortform not found."));
        if (shortform.getStatus() != ShortformStatus.ACTIVE) {
            throw new NotFoundException("Shortform is not active.");
        }

        List<ShortformStock> stocks = shortformStockRepository.findByShortformId(shortformId);
        if (stocks.isEmpty()) {
            throw new NotFoundException("No stock tags found for this shortform.");
        }

        ShortformStock primaryStock = stocks.get(0);
        StockPriceResponse price = stockService.getCurrentPrice(primaryStock.getStockTicker());

        return aiReportClient.generateShortformReport(
                new ShortformGenerateRequest(
                        shortformId,
                        primaryStock.getStockTicker(),
                        primaryStock.getStockName(),
                        defaultString(shortform.getAiSummary()),
                        price.getCurrentPrice(),
                        price.getChangeRate(),
                        price.getForeignNetBuyQuantity(),
                        price.getInstitutionNetBuyQuantity(),
                        forceRefresh
                )
        );
    }

    public StockDetailReportResponse getStockDetailReport(String stockCode, boolean forceRefresh) {
        StockDetailResponse detail = stockService.getDetail(stockCode);
        StockPriceResponse price = stockService.getCurrentPrice(stockCode);

        return aiReportClient.generateStockDetailReport(
                new StockDetailGenerateRequest(
                        detail.getCode(),
                        detail.getName(),
                        detail.getMarket(),
                        defaultString(detail.getSector()),
                        price.getCurrentPrice(),
                        price.getChangeRate(),
                        detail.getMarketCap(),
                        detail.getPer(),
                        detail.getPbr(),
                        detail.getEps(),
                        detail.getBps(),
                        detail.getFiftyTwoWeekHighPrice(),
                        detail.getFiftyTwoWeekLowPrice(),
                        detail.getOperatingProfitMargin(),
                        detail.getForeignNetBuyQuantity(),
                        detail.getInstitutionNetBuyQuantity(),
                        forceRefresh
                )
        );
    }

    private String defaultString(String value) {
        return value == null ? "" : value;
    }
}
