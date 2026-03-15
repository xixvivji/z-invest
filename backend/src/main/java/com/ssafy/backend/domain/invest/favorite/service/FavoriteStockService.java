package com.ssafy.backend.domain.invest.favorite.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.invest.favorite.dto.FavoriteStockResponse;
import com.ssafy.backend.domain.invest.favorite.entity.FavoriteStock;
import com.ssafy.backend.domain.invest.favorite.repository.FavoriteStockRepository;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.repository.StockRepository;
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
public class FavoriteStockService {
    private static final MarketType SERVICE_MARKET = MarketType.KOSPI;

    private final FavoriteStockRepository favoriteStockRepository;
    private final AppUserRepository appUserRepository;
    private final StockRepository stockRepository;
    private final StockMarketDataService stockMarketDataService;

    @Transactional(readOnly = true)
    public List<FavoriteStockResponse> getFavorites(String userId) {
        AppUser appUser = getUser(userId);
        return favoriteStockRepository.findAllByAppUserOrderByCreatedAtDesc(appUser)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public FavoriteStockResponse addFavorite(String userId, String stockCode) {
        AppUser appUser = getUser(userId);
        Stock stock = getStock(stockCode);

        if (favoriteStockRepository.existsByAppUserAndStock(appUser, stock)) {
            throw BusinessException.of(ErrorCode.CONFLICT, "이미 관심종목에 추가된 종목입니다.");
        }

        FavoriteStock favoriteStock = favoriteStockRepository.save(FavoriteStock.builder()
                .appUser(appUser)
                .stock(stock)
                .build());

        return toResponse(favoriteStock);
    }

    @Transactional
    public void removeFavorite(String userId, String stockCode) {
        AppUser appUser = getUser(userId);
        Stock stock = getStock(stockCode);

        if (!favoriteStockRepository.existsByAppUserAndStock(appUser, stock)) {
            throw new NotFoundException("관심종목에 없는 종목입니다.");
        }

        favoriteStockRepository.deleteByAppUserAndStock(appUser, stock);
    }

    private FavoriteStockResponse toResponse(FavoriteStock favoriteStock) {
        StockPriceResponse priceResponse = stockMarketDataService.getCurrentPrice(favoriteStock.getStock());
        return FavoriteStockResponse.from(favoriteStock, priceResponse);
    }

    private AppUser getUser(String userId) {
        if (!StringUtils.hasText(userId)) {
            throw BusinessException.of(ErrorCode.UNAUTHORIZED, "인증된 사용자 정보가 없습니다.");
        }

        try {
            return appUserRepository.findById(Long.valueOf(userId))
                    .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다."));
        } catch (NumberFormatException exception) {
            throw BusinessException.of(ErrorCode.UNAUTHORIZED, "인증된 사용자 정보가 올바르지 않습니다.");
        }
    }

    private Stock getStock(String stockCode) {
        String normalizedCode = stockCode == null ? "" : stockCode.trim();
        if (!StringUtils.hasText(normalizedCode)) {
            throw BusinessException.of(ErrorCode.INVALID_INPUT_VALUE, "종목 코드는 비어 있을 수 없습니다.");
        }
        return stockRepository.findByCodeAndMarketAndActiveTrue(normalizedCode, SERVICE_MARKET)
                .orElseThrow(() -> new NotFoundException("KOSPI 종목을 찾을 수 없습니다."));
    }
}
