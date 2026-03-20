package com.ssafy.backend.domain.invest.order.service;

import com.ssafy.backend.domain.account.entity.Account;
import com.ssafy.backend.domain.account.entity.enums.AccountType;
import com.ssafy.backend.domain.account.repository.AccountRepository;
import com.ssafy.backend.domain.account.service.DemandDepositService;
import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.auth.service.FinanceLinkService;
import com.ssafy.backend.domain.invest.account.entity.InvestmentAccount;
import com.ssafy.backend.domain.invest.account.service.InvestmentAccountService;
import com.ssafy.backend.domain.invest.holding.service.HoldingService;
import com.ssafy.backend.domain.invest.order.dto.StockOrderCreateRequest;
import com.ssafy.backend.domain.invest.order.dto.StockOrderExecutionResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderOverviewResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderPreviewResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderResponse;
import com.ssafy.backend.domain.invest.order.entity.OrderSide;
import com.ssafy.backend.domain.invest.order.entity.OrderSource;
import com.ssafy.backend.domain.invest.order.entity.OrderStatus;
import com.ssafy.backend.domain.invest.order.entity.OrderType;
import com.ssafy.backend.domain.invest.order.entity.StockOrder;
import com.ssafy.backend.domain.invest.order.entity.StockOrderExecution;
import com.ssafy.backend.domain.invest.order.repository.StockOrderExecutionRepository;
import com.ssafy.backend.domain.invest.order.repository.StockOrderRepository;
import com.ssafy.backend.domain.stock.dto.StockPriceResponse;
import com.ssafy.backend.domain.stock.entity.MarketType;
import com.ssafy.backend.domain.stock.entity.Stock;
import com.ssafy.backend.domain.stock.repository.StockRepository;
import com.ssafy.backend.domain.stock.service.StockMarketDataService;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.exception.NotFoundException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class StockOrderService {
    private static final MarketType SERVICE_MARKET = MarketType.KOSPI;

    private final StockOrderRepository stockOrderRepository;
    private final StockOrderExecutionRepository stockOrderExecutionRepository;
    private final AppUserResolver appUserResolver;
    private final StockRepository stockRepository;
    private final HoldingService holdingService;
    private final FinanceLinkService financeLinkService;
    private final DemandDepositService demandDepositService;
    private final AccountRepository accountRepository;
    private final StockMarketDataService stockMarketDataService;
    private final InvestmentAccountService investmentAccountService;

    @Transactional
    public List<StockOrderResponse> getOrders(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        InvestmentAccount investmentAccount = investmentAccountService.getDefaultInvestmentAccount(appUser);
        return stockOrderRepository.findAllByInvestmentAccountOrderByOrderedAtDesc(investmentAccount)
                .stream()
                .map(StockOrderResponse::from)
                .toList();
    }

    @Transactional
    public List<StockOrderExecutionResponse> getExecutions(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        InvestmentAccount investmentAccount = investmentAccountService.getDefaultInvestmentAccount(appUser);
        return stockOrderExecutionRepository.findAllByStockOrderInvestmentAccountOrderByExecutedAtDesc(investmentAccount)
                .stream()
                .map(StockOrderExecutionResponse::from)
                .toList();
    }

    @Transactional
    public StockOrderOverviewResponse getOrderOverview(String userId) {
        List<StockOrderResponse> orders = getOrders(userId);
        List<StockOrderExecutionResponse> executions = getExecutions(userId);

        List<StockOrderResponse> pendingOrders = orders.stream()
                .filter(order -> "PENDING".equals(order.getStatus()) || "SUBMITTED".equals(order.getStatus()))
                .toList();

        List<StockOrderOverviewResponse.FilledOrderGroup> filledGroups = executions.stream()
                .collect(Collectors.groupingBy(
                        execution -> execution.getExecutedAt().substring(0, 10),
                        java.util.LinkedHashMap::new,
                        Collectors.toList()
                ))
                .entrySet()
                .stream()
                .map(entry -> StockOrderOverviewResponse.FilledOrderGroup.builder()
                        .label(entry.getKey())
                        .executions(entry.getValue())
                        .build())
                .toList();

        return StockOrderOverviewResponse.builder()
                .pendingCount(pendingOrders.size())
                .filledCount(executions.size())
                .pendingOrders(pendingOrders)
                .filledGroups(filledGroups)
                .build();
    }

    @Transactional
    public StockOrderPreviewResponse previewOrder(String userId, String stockCode, StockOrderCreateRequest request) {
        AppUser appUser = appUserResolver.resolve(userId);
        InvestmentAccount investmentAccount = investmentAccountService.getDefaultInvestmentAccount(appUser);
        Stock stock = getStock(stockCode);
        long executionPrice = resolveExecutionPrice(stock, request);
        long estimatedAmount = executionPrice * request.getQuantity();
        long orderableCash = getOrderableCash(investmentAccount);
        boolean orderable = request.getSide() == OrderSide.SELL || orderableCash >= estimatedAmount;
        String message = orderable
                ? "주문 가능 금액 기준으로 주문 가능합니다."
                : "주문 가능 금액이 부족합니다.";

        return StockOrderPreviewResponse.builder()
                .stockCode(stock.getCode())
                .stockName(stock.getName())
                .side(request.getSide().name())
                .orderType(request.getOrderType().name())
                .quantity(request.getQuantity())
                .requestedPrice(request.getOrderType() == OrderType.MARKET ? null : request.getPrice())
                .estimatedExecutionPrice(executionPrice)
                .estimatedAmount(estimatedAmount)
                .orderableCash(orderableCash)
                .orderable(orderable)
                .message(message)
                .build();
    }

    @Transactional
    public StockOrderResponse createOrder(String userId, String stockCode, StockOrderCreateRequest request) {
        AppUser appUser = appUserResolver.resolve(userId);
        InvestmentAccount investmentAccount = investmentAccountService.getDefaultInvestmentAccount(appUser);
        Stock stock = getStock(stockCode);
        TradingAccount tradingAccount = getTradingAccount(investmentAccount, appUser);
        long executionPrice = resolveExecutionPrice(stock, request);

        StockOrder stockOrder = request.getSide() == OrderSide.BUY
                ? executeBuy(appUser, investmentAccount, tradingAccount, stock, request, executionPrice)
                : executeSell(appUser, investmentAccount, tradingAccount, stock, request, executionPrice);

        StockOrder savedOrder = stockOrderRepository.save(stockOrder);
        stockOrderExecutionRepository.save(
                StockOrderExecution.builder()
                        .stockOrder(savedOrder)
                        .quantity(savedOrder.getExecutedQuantity())
                        .price(savedOrder.getExecutedPrice())
                        .amount(savedOrder.getAmount())
                        .externalExecutionId(savedOrder.getExternalOrderId())
                        .message(savedOrder.getMessage())
                        .executedAt(savedOrder.getExecutedAt())
                        .build()
        );
        return StockOrderResponse.from(savedOrder);
    }

    private StockOrder executeBuy(
            AppUser appUser,
            InvestmentAccount investmentAccount,
            TradingAccount tradingAccount,
            Stock stock,
            StockOrderCreateRequest request,
            long executionPrice
    ) {
        long executedAmount = executionPrice * request.getQuantity();
        Map<String, Object> response = demandDepositService.withdraw(
                tradingAccount.userKey(),
                tradingAccount.accountNo(),
                String.valueOf(executedAmount),
                buildSummary("BUY", stock.getCode(), stock.getName(), request.getQuantity())
        );
        validateFinanceResponse(response, "buy");
        holdingService.applyExecutedBuy(appUser, stock, request.getQuantity(), executionPrice);

        return StockOrder.builder()
                .appUser(appUser)
                .investmentAccount(investmentAccount)
                .stock(stock)
                .side(OrderSide.BUY)
                .orderType(request.getOrderType())
                .status(OrderStatus.FILLED)
                .source(OrderSource.FINANCE)
                .quantity(request.getQuantity())
                .price(request.getPrice())
                .amount(executedAmount)
                .executedQuantity(request.getQuantity())
                .executedPrice(executionPrice)
                .externalOrderId(extractExternalOrderId(response))
                .message(buildFilledMessage("buy", request.getOrderType(), executionPrice))
                .executedAt(LocalDateTime.now())
                .build();
    }

    private StockOrder executeSell(
            AppUser appUser,
            InvestmentAccount investmentAccount,
            TradingAccount tradingAccount,
            Stock stock,
            StockOrderCreateRequest request,
            long executionPrice
    ) {
        validateSellable(appUser, stock, request.getQuantity());
        long executedAmount = executionPrice * request.getQuantity();
        Map<String, Object> response = demandDepositService.deposit(
                tradingAccount.userKey(),
                tradingAccount.accountNo(),
                String.valueOf(executedAmount),
                buildSummary("SELL", stock.getCode(), stock.getName(), request.getQuantity())
        );
        validateFinanceResponse(response, "sell");
        holdingService.applyExecutedSell(appUser, stock, request.getQuantity());

        return StockOrder.builder()
                .appUser(appUser)
                .investmentAccount(investmentAccount)
                .stock(stock)
                .side(OrderSide.SELL)
                .orderType(request.getOrderType())
                .status(OrderStatus.FILLED)
                .source(OrderSource.FINANCE)
                .quantity(request.getQuantity())
                .price(request.getPrice())
                .amount(executedAmount)
                .executedQuantity(request.getQuantity())
                .executedPrice(executionPrice)
                .externalOrderId(extractExternalOrderId(response))
                .message(buildFilledMessage("sell", request.getOrderType(), executionPrice))
                .executedAt(LocalDateTime.now())
                .build();
    }

    private TradingAccount getTradingAccount(AppUser appUser) {
        InvestmentAccount investmentAccount = investmentAccountService.getDefaultInvestmentAccount(appUser);
        return getTradingAccount(investmentAccount, appUser);
    }

    private TradingAccount getTradingAccount(InvestmentAccount investmentAccount, AppUser appUser) {
        String userKey = financeLinkService.getOrProvisionUserKey(appUser);
        Account account = investmentAccount.getCashAccount();
        if (account == null) {
            account = accountRepository.findByUserKeyAndAccountType(userKey, AccountType.PERSONAL)
                    .orElseThrow(() -> BusinessException.of(
                            ErrorCode.UNPROCESSABLE_ENTITY,
                            "Create a PERSONAL cash account first."
                    ));
        }
        return new TradingAccount(userKey, account.getAccountNo());
    }

    private void validateSellable(AppUser appUser, Stock stock, long quantity) {
        var holding = holdingService.getHolding(appUser, stock);
        if (holding == null || holding.getQuantity() < quantity) {
            throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "Not enough holding quantity for sell order.");
        }
    }

    @SuppressWarnings("unchecked")
    private void validateFinanceResponse(Map<String, Object> response, String actionLabel) {
        Object headerObj = response == null ? null : response.get("Header");
        if (!(headerObj instanceof Map<?, ?> header)) {
            throw BusinessException.of(ErrorCode.SERVICE_UNAVAILABLE, "Finance " + actionLabel + " response is invalid.");
        }

        Object responseCode = header.get("responseCode");
        if ("H0000".equals(responseCode)) {
            return;
        }

        String responseMessage = header.get("responseMessage") == null
                ? "Finance " + actionLabel + " request failed."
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
        return String.format("Stock %s %s(%s) x%d", action, stockName, stockCode, quantity);
    }

    private long resolveExecutionPrice(Stock stock, StockOrderCreateRequest request) {
        if (request.getOrderType() == OrderType.LIMIT) {
            if (request.getPrice() == null || request.getPrice() <= 0L) {
                throw BusinessException.of(ErrorCode.INVALID_INPUT_VALUE, "Limit order requires a positive price.");
            }
            return request.getPrice();
        }

        StockPriceResponse currentPrice = stockMarketDataService.getCurrentPrice(stock);
        if (currentPrice.getCurrentPrice() <= 0L) {
            throw BusinessException.of(ErrorCode.SERVICE_UNAVAILABLE, "Failed to resolve current market price.");
        }
        return currentPrice.getCurrentPrice();
    }

    private String buildFilledMessage(String action, OrderType orderType, long executionPrice) {
        if (orderType == OrderType.MARKET) {
            return String.format("Market %s order filled at %d.", action, executionPrice);
        }
        return String.format("Limit %s order filled at %d.", action, executionPrice);
    }

    private Stock getStock(String stockCode) {
        String normalizedCode = stockCode == null ? "" : stockCode.trim();
        if (!StringUtils.hasText(normalizedCode)) {
            throw BusinessException.of(ErrorCode.INVALID_INPUT_VALUE, "Stock code is required.");
        }
        return stockRepository.findByCodeAndMarketAndActiveTrue(normalizedCode, SERVICE_MARKET)
                .orElseThrow(() -> new NotFoundException("Stock not found."));
    }

    private record TradingAccount(String userKey, String accountNo) {
    }

    @SuppressWarnings("unchecked")
    private long getOrderableCash(InvestmentAccount investmentAccount) {
        try {
            TradingAccount tradingAccount = getTradingAccount(investmentAccount, investmentAccount.getAppUser());
            Map<String, Object> response = demandDepositService.getBalance(tradingAccount.userKey(), tradingAccount.accountNo());
            Object recObj = response.get("REC");
            if (recObj instanceof Map<?, ?> rec) {
                Object balance = rec.get("accountBalance");
                if (balance != null) {
                    return Long.parseLong(balance.toString());
                }
            }
        } catch (Exception ignored) {
            // Preview should remain available even if live balance lookup fails.
        }
        return 0L;
    }
}
