package com.ssafy.backend.domain.invest.holding.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.invest.holding.dto.HoldingResponse;
import com.ssafy.backend.domain.invest.holding.dto.PortfolioSummaryResponse;
import com.ssafy.backend.domain.invest.holding.entity.Holding;
import com.ssafy.backend.domain.invest.holding.repository.HoldingRepository;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.service.StockMarketDataService;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.exception.NotFoundException;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class HoldingService {

    private final HoldingRepository holdingRepository;
    private final AppUserRepository appUserRepository;
    private final StockMarketDataService stockMarketDataService;

    @Transactional(readOnly = true)
    public List<HoldingResponse> getHoldings(String userId) {
        AppUser appUser = getUser(userId);
        return holdingRepository.findAllByAppUserOrderByUpdatedAtDesc(appUser)
                .stream()
                .filter(holding -> holding.getQuantity() > 0)
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PortfolioSummaryResponse getPortfolioSummary(String userId) {
        List<HoldingResponse> holdings = getHoldings(userId);
        long totalEvaluationAmount = holdings.stream().mapToLong(HoldingResponse::getEvaluationAmount).sum();
        long totalPurchaseAmount = holdings.stream().mapToLong(HoldingResponse::getPurchaseAmount).sum();
        long totalProfitLoss = totalEvaluationAmount - totalPurchaseAmount;
        double totalProfitRate = totalPurchaseAmount == 0L ? 0.0 : (totalProfitLoss * 100.0) / totalPurchaseAmount;

        return PortfolioSummaryResponse.builder()
                .holdingCount(holdings.size())
                .totalEvaluationAmount(totalEvaluationAmount)
                .totalPurchaseAmount(totalPurchaseAmount)
                .totalProfitLoss(totalProfitLoss)
                .totalProfitRate(totalProfitRate)
                .build();
    }

    @Transactional(readOnly = true)
    public Holding getHolding(AppUser appUser, com.ssafy.backend.domain.stock.entity.Stock stock) {
        return holdingRepository.findByAppUserAndStock(appUser, stock).orElse(null);
    }

    @Transactional
    public Holding saveHolding(Holding holding) {
        return holdingRepository.save(holding);
    }

    @Transactional
    public void deleteHolding(Holding holding) {
        holdingRepository.delete(holding);
    }

    private HoldingResponse toResponse(Holding holding) {
        StockPriceResponse priceResponse = stockMarketDataService.getCurrentPrice(holding.getStock());
        return HoldingResponse.from(holding, priceResponse);
    }

    private AppUser getUser(String userId) {
        if (!StringUtils.hasText(userId)) {
            throw BusinessException.of(ErrorCode.UNAUTHORIZED, "Authenticated user is required.");
        }
        try {
            return appUserRepository.findById(Long.valueOf(userId))
                    .orElseThrow(() -> new NotFoundException("User not found."));
        } catch (NumberFormatException exception) {
            throw BusinessException.of(ErrorCode.UNAUTHORIZED, "Authenticated user is invalid.");
        }
    }
}
