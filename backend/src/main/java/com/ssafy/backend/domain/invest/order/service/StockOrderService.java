package com.ssafy.backend.domain.invest.order.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.invest.account.entity.InvestmentAccount;
import com.ssafy.backend.domain.invest.account.service.InvestmentAccountCashService;
import com.ssafy.backend.domain.invest.account.service.InvestmentAccountService;
import com.ssafy.backend.domain.invest.holding.service.HoldingService;
import com.ssafy.backend.domain.invest.order.dto.StockOrderCancelResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderCreateRequest;
import com.ssafy.backend.domain.invest.order.dto.StockOrderExecutionResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderOverviewResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderPreviewResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderResponse;
import com.ssafy.backend.domain.invest.order.dto.StockOrderUpdateRequest;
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
import com.ssafy.backend.domain.stock.service.StockTradingWindowService;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.exception.NotFoundException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class StockOrderService {
    private static final MarketType SERVICE_MARKET = MarketType.KOSPI;
    private static final double FEE_RATE = 0.001; // 0.1% 기본 수수료

    private final StockOrderRepository stockOrderRepository;
    private final StockOrderExecutionRepository stockOrderExecutionRepository;
    private final AppUserResolver appUserResolver;
    private final AppUserRepository appUserRepository;
    private final StockRepository stockRepository;
    private final HoldingService holdingService;
    private final StockMarketDataService stockMarketDataService;
    private final InvestmentAccountService investmentAccountService;
    private final InvestmentAccountCashService investmentAccountCashService;
    private final StockTradingWindowService stockTradingWindowService;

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
        if (!stockTradingWindowService.isTradingAvailableNow()) {
            return StockOrderPreviewResponse.builder()
                    .stockCode(stock.getCode())
                    .stockName(stock.getName())
                    .side(request.getSide().name())
                    .orderType(request.getOrderType().name())
                    .quantity(request.getQuantity())
                    .requestedPrice(request.getOrderType() == OrderType.MARKET ? null : request.getPrice())
                    .estimatedExecutionPrice(0L)
                    .estimatedAmount(0L)
                    .orderableCash(investmentAccount.getCashBalance())
                    .orderable(false)
                    .message(stockTradingWindowService.getTradingWindowMessage())
                    .build();
        }
        long marketPrice = getCurrentMarketPrice(stock);
        boolean immediatelyFillable = shouldFillImmediately(request, marketPrice);
        long estimatedExecutionPrice = resolvePreviewExecutionPrice(request, marketPrice);
        long estimatedAmount = estimatedExecutionPrice * request.getQuantity();
        long estimatedFee = request.getSide() == OrderSide.BUY ? calculateFee(appUser, estimatedAmount) : 0L;
        long orderableCash = investmentAccount.getCashBalance();
        boolean orderable = request.getSide() == OrderSide.SELL || orderableCash >= estimatedAmount + estimatedFee;

        return StockOrderPreviewResponse.builder()
                .stockCode(stock.getCode())
                .stockName(stock.getName())
                .side(request.getSide().name())
                .orderType(request.getOrderType().name())
                .quantity(request.getQuantity())
                .requestedPrice(request.getOrderType() == OrderType.MARKET ? null : request.getPrice())
                .estimatedExecutionPrice(estimatedExecutionPrice)
                .estimatedAmount(estimatedAmount)
                .orderableCash(orderableCash)
                .orderable(orderable)
                .message(buildPreviewMessage(request, immediatelyFillable, orderable))
                .build();
    }

    @Transactional
    public StockOrderResponse createOrder(String userId, String stockCode, StockOrderCreateRequest request) {
        validateTradingWindow();
        AppUser appUser = appUserResolver.resolve(userId);
        InvestmentAccount investmentAccount = investmentAccountService.getDefaultInvestmentAccount(appUser);
        Stock stock = getStock(stockCode);
        long marketPrice = getCurrentMarketPrice(stock);

        StockOrder stockOrder;
        if (shouldFillImmediately(request, marketPrice)) {
            stockOrder = request.getSide() == OrderSide.BUY
                    ? executeBuy(appUser, investmentAccount, stock, request, marketPrice)
                    : executeSell(appUser, investmentAccount, stock, request, marketPrice);
        } else {
            stockOrder = createPendingOrder(appUser, investmentAccount, stock, request);
        }

        StockOrder savedOrder = stockOrderRepository.save(stockOrder);
        saveExecutionIfFilled(savedOrder);
        return StockOrderResponse.from(savedOrder);
    }

    @Transactional
    public StockOrderResponse updateOrder(String userId, Long orderId, StockOrderUpdateRequest request) {
        validateTradingWindow();
        AppUser appUser = appUserResolver.resolve(userId);
        StockOrder order = getOwnedOrder(appUser, orderId);
        validateModifiable(order);

        if (request.getQuantity() <= 0L) {
            throw BusinessException.of(ErrorCode.INVALID_INPUT_VALUE, "Order quantity must be greater than zero.");
        }
        if (request.getPrice() == null || request.getPrice() <= 0L) {
            throw BusinessException.of(ErrorCode.INVALID_INPUT_VALUE, "Limit order price must be greater than zero.");
        }

        StockOrderCreateRequest normalizedRequest = new StockOrderCreateRequest();
        normalizedRequest.setSide(order.getSide());
        normalizedRequest.setOrderType(order.getOrderType());
        normalizedRequest.setQuantity(request.getQuantity());
        normalizedRequest.setPrice(request.getPrice());

        long marketPrice = getCurrentMarketPrice(order.getStock());
        if (shouldFillImmediately(normalizedRequest, marketPrice)) {
            fillExistingOrder(appUser, order, normalizedRequest, marketPrice);
        } else {
            order.setQuantity(normalizedRequest.getQuantity());
            order.setPrice(normalizedRequest.getPrice());
            order.setAmount(normalizedRequest.getPrice() * normalizedRequest.getQuantity());
            order.setStatus(OrderStatus.PENDING);
            order.setExecutedQuantity(0L);
            order.setExecutedPrice(0L);
            order.setExecutedAt(null);
            order.setMessage(buildPendingMessage(normalizedRequest));
        }

        StockOrder savedOrder = stockOrderRepository.save(order);
        saveExecutionIfFilled(savedOrder);
        return StockOrderResponse.from(savedOrder);
    }

    @Transactional
    public StockOrderCancelResponse cancelOrder(String userId, Long orderId) {
        AppUser appUser = appUserResolver.resolve(userId);
        StockOrder order = getOwnedOrder(appUser, orderId);
        validateModifiable(order);

        order.setStatus(OrderStatus.CANCELED);
        order.setMessage("주문이 취소되었습니다.");
        order.setExecutedAt(null);
        stockOrderRepository.save(order);

        return StockOrderCancelResponse.builder()
                .orderId(order.getId())
                .status(order.getStatus().name())
                .message(order.getMessage())
                .build();
    }

    private void saveExecutionIfFilled(StockOrder savedOrder) {
        if (savedOrder.getStatus() != OrderStatus.FILLED) {
            return;
        }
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
    }

    private StockOrder executeBuy(
            AppUser appUser,
            InvestmentAccount investmentAccount,
            Stock stock,
            StockOrderCreateRequest request,
            long executionPrice
    ) {
        long executedAmount = executionPrice * request.getQuantity();
        Long storedPrice = request.getOrderType() == OrderType.MARKET ? executionPrice : request.getPrice();
        boolean discountApplied = appUser.getFeeDiscountCount() > 0;
        long fee = discountApplied ? 0L : Math.round(executedAmount * FEE_RATE);

        // 잔액 사전 검증 (수수료 포함)
        if (investmentAccount.getCashBalance() < executedAmount + fee) {
            throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "주문 가능 금액이 부족합니다.");
        }

        investmentAccountCashService.withdraw(appUser.getId().toString(), executedAmount + fee);
        holdingService.applyExecutedBuy(appUser, stock, request.getQuantity(), executionPrice);
        if (discountApplied) {
            consumeFeeDiscount(appUser);
        }

        return StockOrder.builder()
                .appUser(appUser)
                .investmentAccount(investmentAccount)
                .stock(stock)
                .side(OrderSide.BUY)
                .orderType(request.getOrderType())
                .status(OrderStatus.FILLED)
                .source(OrderSource.FINANCE)
                .quantity(request.getQuantity())
                .price(storedPrice)
                .amount(executedAmount)
                .executedQuantity(request.getQuantity())
                .executedPrice(executionPrice)
                .externalOrderId(null)
                .message(buildFilledMessage("buy", request.getOrderType(), executionPrice))
                .executedAt(LocalDateTime.now())
                .build();
    }

    private StockOrder executeSell(
            AppUser appUser,
            InvestmentAccount investmentAccount,
            Stock stock,
            StockOrderCreateRequest request,
            long executionPrice
    ) {
        validateSellable(appUser, stock, request.getQuantity());
        long executedAmount = executionPrice * request.getQuantity();
        Long storedPrice = request.getOrderType() == OrderType.MARKET ? executionPrice : request.getPrice();
        boolean discountApplied = appUser.getFeeDiscountCount() > 0;
        long fee = discountApplied ? 0L : Math.round(executedAmount * FEE_RATE);
        long netReceived = executedAmount - fee;

        holdingService.applyExecutedSell(appUser, stock, request.getQuantity());
        investmentAccountService.increaseCashBalance(investmentAccount, netReceived);
        if (discountApplied) {
            consumeFeeDiscount(appUser);
        }

        return StockOrder.builder()
                .appUser(appUser)
                .investmentAccount(investmentAccount)
                .stock(stock)
                .side(OrderSide.SELL)
                .orderType(request.getOrderType())
                .status(OrderStatus.FILLED)
                .source(OrderSource.FINANCE)
                .quantity(request.getQuantity())
                .price(storedPrice)
                .amount(executedAmount)
                .executedQuantity(request.getQuantity())
                .executedPrice(executionPrice)
                .externalOrderId(null)
                .message(buildFilledMessage("sell", request.getOrderType(), executionPrice))
                .executedAt(LocalDateTime.now())
                .build();
    }

    private StockOrder createPendingOrder(
            AppUser appUser,
            InvestmentAccount investmentAccount,
            Stock stock,
            StockOrderCreateRequest request
    ) {
        long requestedPrice = request.getPrice() == null ? 0L : request.getPrice();
        long orderAmount = requestedPrice * request.getQuantity();

        return StockOrder.builder()
                .appUser(appUser)
                .investmentAccount(investmentAccount)
                .stock(stock)
                .side(request.getSide())
                .orderType(request.getOrderType())
                .status(OrderStatus.PENDING)
                .source(OrderSource.FINANCE)
                .quantity(request.getQuantity())
                .price(request.getPrice())
                .amount(orderAmount)
                .executedQuantity(0L)
                .executedPrice(0L)
                .externalOrderId(null)
                .message(buildPendingMessage(request))
                .executedAt(null)
                .build();
    }

    private void fillExistingOrder(
            AppUser appUser,
            StockOrder order,
            StockOrderCreateRequest request,
            long executionPrice
    ) {
        long executedAmount = executionPrice * request.getQuantity();
        Long storedPrice = request.getOrderType() == OrderType.MARKET ? executionPrice : request.getPrice();
        boolean discountApplied = appUser.getFeeDiscountCount() > 0;
        long fee = discountApplied ? 0L : Math.round(executedAmount * FEE_RATE);

        if (request.getSide() == OrderSide.BUY) {
            InvestmentAccount investmentAccount = order.getInvestmentAccount();
            if (investmentAccount.getCashBalance() < executedAmount + fee) {
                throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "주문 가능 금액이 부족합니다.");
            }
            investmentAccountCashService.withdraw(appUser.getId().toString(), executedAmount + fee);
            holdingService.applyExecutedBuy(appUser, order.getStock(), request.getQuantity(), executionPrice);
        } else {
            validateSellable(appUser, order.getStock(), request.getQuantity());
            holdingService.applyExecutedSell(appUser, order.getStock(), request.getQuantity());
            investmentAccountService.increaseCashBalance(order.getInvestmentAccount(), executedAmount - fee);
        }
        if (discountApplied) {
            consumeFeeDiscount(appUser);
        }

        order.setQuantity(request.getQuantity());
        order.setPrice(storedPrice);
        order.setAmount(executedAmount);
        order.setStatus(OrderStatus.FILLED);
        order.setExecutedQuantity(request.getQuantity());
        order.setExecutedPrice(executionPrice);
        order.setMessage(buildFilledMessage(request.getSide() == OrderSide.BUY ? "buy" : "sell", request.getOrderType(), executionPrice));
        order.setExecutedAt(LocalDateTime.now());
    }

    private void validateSellable(AppUser appUser, Stock stock, long quantity) {
        var holding = holdingService.getHolding(appUser, stock);
        if (holding == null || holding.getQuantity() < quantity) {
            throw BusinessException.of(ErrorCode.UNPROCESSABLE_ENTITY, "Not enough holding quantity for sell order.");
        }
    }

    private void validateTradingWindow() {
        if (!stockTradingWindowService.isTradingAvailableNow()) {
            throw BusinessException.of(
                    ErrorCode.UNPROCESSABLE_ENTITY,
                    stockTradingWindowService.getTradingWindowMessage()
            );
        }
    }

    private boolean shouldFillImmediately(StockOrderCreateRequest request, long marketPrice) {
        if (request.getOrderType() == OrderType.MARKET) {
            return true;
        }

        Long requestedPrice = request.getPrice();
        if (requestedPrice == null || requestedPrice <= 0L) {
            throw BusinessException.of(ErrorCode.INVALID_INPUT_VALUE, "Limit order requires a positive price.");
        }

        if (request.getSide() == OrderSide.BUY) {
            return requestedPrice >= marketPrice;
        }
        return requestedPrice <= marketPrice;
    }

    private long resolvePreviewExecutionPrice(StockOrderCreateRequest request, long marketPrice) {
        if (request.getOrderType() == OrderType.MARKET) {
            return marketPrice;
        }

        Long requestedPrice = request.getPrice();
        if (requestedPrice == null || requestedPrice <= 0L) {
            throw BusinessException.of(ErrorCode.INVALID_INPUT_VALUE, "Limit order requires a positive price.");
        }

        return shouldFillImmediately(request, marketPrice) ? marketPrice : requestedPrice;
    }

    private long getCurrentMarketPrice(Stock stock) {
        StockPriceResponse currentPrice = stockMarketDataService.getCurrentPrice(stock);
        if (currentPrice.getCurrentPrice() <= 0L) {
            throw BusinessException.of(ErrorCode.SERVICE_UNAVAILABLE, "Failed to resolve current market price.");
        }
        return currentPrice.getCurrentPrice();
    }

    private String buildPreviewMessage(
            StockOrderCreateRequest request,
            boolean immediatelyFillable,
            boolean orderable
    ) {
        if (!orderable) {
            return "주문 가능 금액이 부족합니다.";
        }
        if (request.getOrderType() == OrderType.MARKET) {
            return "시장가 주문은 현재가 기준으로 즉시 체결됩니다.";
        }
        if (immediatelyFillable) {
            return "현재 시세와 조건이 맞아 즉시 체결될 수 있습니다.";
        }
        return "현재 시세와 조건이 맞지 않아 대기 주문으로 접수됩니다.";
    }

    private String buildFilledMessage(String action, OrderType orderType, long executionPrice) {
        if (orderType == OrderType.MARKET) {
            return String.format("Market %s order filled at %d.", action, executionPrice);
        }
        return String.format("Limit %s order filled at %d.", action, executionPrice);
    }

    private String buildPendingMessage(StockOrderCreateRequest request) {
        if (request.getSide() == OrderSide.BUY) {
            return "지정가 매수 주문이 대기 상태로 접수되었습니다.";
        }
        return "지정가 매도 주문이 대기 상태로 접수되었습니다.";
    }

    private Stock getStock(String stockCode) {
        String normalizedCode = stockCode == null ? "" : stockCode.trim();
        if (!StringUtils.hasText(normalizedCode)) {
            throw BusinessException.of(ErrorCode.INVALID_INPUT_VALUE, "Stock code is required.");
        }
        return stockRepository.findByCodeAndMarketAndActiveTrue(normalizedCode, SERVICE_MARKET)
                .orElseThrow(() -> new NotFoundException("Stock not found."));
    }

    private StockOrder getOwnedOrder(AppUser appUser, Long orderId) {
        return stockOrderRepository.findByIdAndAppUser(orderId, appUser)
                .orElseThrow(() -> new NotFoundException("Order not found."));
    }

    private long calculateFee(AppUser appUser, long amount) {
        if (appUser.getFeeDiscountCount() > 0) {
            return 0L;
        }
        return Math.round(amount * FEE_RATE);
    }

    private void consumeFeeDiscount(AppUser appUser) {
        if (appUser.getFeeDiscountCount() > 0) {
            appUser.setFeeDiscountCount(appUser.getFeeDiscountCount() - 1);
            appUserRepository.save(appUser);
        }
    }

    private void validateModifiable(StockOrder order) {
        if (!(order.getStatus() == OrderStatus.PENDING || order.getStatus() == OrderStatus.SUBMITTED)) {
            throw BusinessException.of(ErrorCode.CONFLICT, "Only pending orders can be changed.");
        }
        if (order.getOrderType() != OrderType.LIMIT) {
            throw BusinessException.of(ErrorCode.CONFLICT, "Only limit orders can be changed.");
        }
    }
}
