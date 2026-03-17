package com.ssafy.backend.domain.invest.holding.dto;

import java.util.List;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class PortfolioDashboardResponse {
    private PortfolioSummaryResponse summary;
    private List<PortfolioChartPoint> chartPoints;
    private List<PortfolioAllocationItem> allocations;
    private List<DashboardHoldingItem> topHoldings;
    private List<GroupPortfolioCard> groupPortfolios;

    @Getter
    @Builder
    public static class PortfolioChartPoint {
        private String label;
        private long assetAmount;
        private double profitRate;
    }

    @Getter
    @Builder
    public static class PortfolioAllocationItem {
        private String label;
        private long amount;
        private double percent;
    }

    @Getter
    @Builder
    public static class DashboardHoldingItem {
        private String stockCode;
        private String stockName;
        private long quantity;
        private long evaluationAmount;
        private double profitRate;
        private String changeDirection;
    }

    @Getter
    @Builder
    public static class GroupPortfolioCard {
        private Long groupId;
        private String groupName;
        private String stockAccountNumber;
        private long cashBalance;
        private int memberCount;
        private String status;
    }
}
