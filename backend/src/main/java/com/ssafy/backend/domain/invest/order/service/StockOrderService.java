package com.ssafy.backend.domain.invest.order.service;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.entity.enums.AccountType;
import com.ssafy.backend.domain.account.repository.AccountRepository;
import com.ssafy.backend.domain.account.service.DemandDepositService;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.auth.service.FinanceLinkService;
import com.ssafy.backend.domain.invest.holding.service.HoldingService;
import com.ssafy.backend.domain.invest.order.dto.StockOrderCreateRequest;
import com.ssafy.backend.domain.invest.order.dto.StockOrderResponse;
import com.ssafy.backend.domain.invest.order.entity.OrderSide;
import com.ssafy.backend.domain.invest.order.entity.OrderStatus;
import com.ssafy.backend.domain.invest.order.entity.OrderSource;
import com.ssafy.backend.domain.invest.order.entity.StockOrder;
import com.ssafy.backend.domain.invest.order.repository.StockOrderRepository;
import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.repository.StockRepository;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.exception.NotFoundException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class StockOrderService {
    private static final MarketType SERVICE_MARKET = MarketType.KOSPI;

    private final StockOrderRepository stockOrderRepository;
    private final AppUserResolver appUserResolver;
    private final StockRepository stockRepository;
    private final HoldingService holdingService;
    private final FinanceLinkService financeLinkService;
    private final DemandDepositService demandDepositService;
    private final AccountRepository accountRepository;

    @Transactional(readOnly = true)
    public List<StockOrderResponse> getOrders(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        return stockOrderRepository.findAllByAppUserOrderByOrderedAtDesc(appUser)
                .stream()
                .map(StockOrderResponse::from)
                .toList();
    }

    @Transactional
    public StockOrderResponse createOrder(String userId, String stockCode, StockOrderCreateRequest request) {
        AppUser appUser = appUserResolver.resolve(userId);
        Stock stock = getStock(stockCode);
        TradingAccount tradingAccount = getTradingAccount(appUser);

        StockOrder stockOrder = request.getSide() == OrderSide.BUY
                ? executeBuy(appUser, tradingAccount, stock, request)
                : executeSell(appUser, tradingAccount, stock, request);

        return StockOrderResponse.from(stockOrderRepository.save(stockOrder));
    }

    private StockOrder executeBuy(AppUser appUser, TradingAccount tradingAccount, Stock stock, StockOrderCreateRequest request) {
        long executedAmount = request.getPrice() * request.getQuantity();
        Map<String, Object> response = demandDepositService.withdraw(
                tradingAccount.userKey(),
                tradingAccount.accountNo(),
                String.valueOf(executedAmount),
                buildSummary("매수", stock.getCode(), stock.getName(), request.getQuantity())
        );
        validateFinanceResponse(response, "매수");
        holdingService.applyExecutedBuy(appUser, stock, request.getQuantity(), request.getPrice());

        return StockOrder.builder()
                .appUser(appUser)
                .stock(stock)
                .side(OrderSide.BUY)
                .status(OrderStatus.FILLED)
                .source(OrderSource.FINANCE)
                .quantity(request.getQuantity())
                .price(request.getPrice())
                .amount(executedAmount)
                .executedQuantity(request.getQuantity())
                .executedPrice(request.getPrice())
                .externalOrderId(extractExternalOrderId(response))
                .message("금융망 계좌 출금이 완료되어 매수 주문이 체결되었습니다.")
                .executedAt(LocalDateTime.now())
                .build();
    }

    private StockOrder executeSell(AppUser appUser, TradingAccount tradingAccount, Stock stock, StockOrderCreateRequest request) {
        validateSellable(appUser, stock, request.getQuantity());
        long executedAmount = request.getPrice() * request.getQuantity();
        Map<String, Object> response = demandDepositService.deposit(
                tradingAccount.userKey(),
                tradingAccount.accountNo(),
                String.valueOf(executedAmount),
                buildSummary("매도", stock.getCode(), stock.getName(), request.getQuantity())
        );
        validateFinanceResponse(response, "매도");
        holdingService.applyExecutedSell(appUser, stock, request.getQuantity());

        return StockOrder.builder()
                .appUser(appUser)
                .stock(stock)
                .side(OrderSide.SELL)
                .status(OrderStatus.FILLED)
                .source(OrderSource.FINANCE)
                .quantity(request.getQuantity())
                .price(request.getPrice())
                .amount(executedAmount)
                .executedQuantity(request.getQuantity())
                .executedPrice(request.getPrice())
                .externalOrderId(extractExternalOrderId(response))
                .message("금융망 계좌 입금이 완료되어 매도 주문이 체결되었습니다.")
                .executedAt(LocalDateTime.now())
                .build();
    }

    private TradingAccount getTradingAccount(AppUser appUser) {
        String userKey = financeLinkService.getOrProvisionUserKey(appUser);
        Account account = accountRepository.findByUserKeyAndAccountType(userKey, AccountType.PERSONAL)
                .orElseThrow(() -> BusinessException.of(
                        ErrorCode.UNPROCESSABLE_ENTITY,
                        "실제 주문을 위해 먼저 PERSONAL 계좌를 개설해야 합니다."
                ));
        return new TradingAccount(userKey, account.getAccountNo());
    }

    private void validateSellable(AppUser appUser, Stock stock, long quantity) {
        var holding = holdingService.getHolding(appUser, stock);
        if (holding == null || holding.getQuantity() < quantity) {
            throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "보유 수량이 부족해 매도할 수 없습니다.");
        }
    }

    @SuppressWarnings("unchecked")
    private void validateFinanceResponse(Map<String, Object> response, String actionLabel) {
        Object headerObj = response == null ? null : response.get("Header");
        if (!(headerObj instanceof Map<?, ?> header)) {
            throw BusinessException.of(ErrorCode.SERVICE_UNAVAILABLE, "금융망 " + actionLabel + " 응답을 해석할 수 없습니다.");
        }

        Object responseCode = header.get("responseCode");
        if ("H0000".equals(responseCode)) {
            return;
        }

        String responseMessage = header.get("responseMessage") == null
                ? "금융망 " + actionLabel + " 처리에 실패했습니다."
                : header.get("responseMessage").toString();
        throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, responseMessage);
    }

    @SuppressWarnings("unchecked")
    private String extractExternalOrderId(Map<String, Object> response) {
        if (response == null) {
            return null;
        }

        Object recObj = response.get("REC");
        if (recObj instanceof Map<?, ?> rec) {
            Object transactionUniqueNo = rec.get("transactionUniqueNo");
            if (transactionUniqueNo != null) {
                return transactionUniqueNo.toString();
            }
        }

        Object headerObj = response.get("Header");
        if (headerObj instanceof Map<?, ?> header) {
            Object txNo = header.get("institutionTransactionUniqueNo");
            if (txNo != null) {
                return txNo.toString();
            }
        }
        return null;
    }

    private String buildSummary(String action, String stockCode, String stockName, long quantity) {
        return String.format("주식 %s %s(%s) %d주", action, stockName, stockCode, quantity);
    }

    private Stock getStock(String stockCode) {
        String normalizedCode = stockCode == null ? "" : stockCode.trim();
        if (!StringUtils.hasText(normalizedCode)) {
            throw BusinessException.of(ErrorCode.INVALID_INPUT_VALUE, "종목 코드는 비어 있을 수 없습니다.");
        }
        return stockRepository.findByCodeAndMarketAndActiveTrue(normalizedCode, SERVICE_MARKET)
                .orElseThrow(() -> new NotFoundException("KOSPI 종목을 찾을 수 없습니다."));
    }

    private record TradingAccount(String userKey, String accountNo) {
    }
}
