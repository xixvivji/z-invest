package com.ssafy.backend.domain.invest.order.dto;

import java.util.List;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class StockOrderOverviewResponse {
    private long pendingCount;
    private long filledCount;
    private List<StockOrderResponse> pendingOrders;
    private List<FilledOrderGroup> filledGroups;

    @Getter
    @Builder
    public static class FilledOrderGroup {
        private String label;
        private List<StockOrderExecutionResponse> executions;
    }
}
