package com.ssafy.backend.domain.stock.dto;

import lombok.Data;

import java.util.List;

@Data
public class OrderBook {
    private String stockCode;
    private String time;
    /** 현재가 (실시간 업데이트용) */
    private long currentPrice;
    /** sell orders: index 0 = best ask (lowest price), index 9 = highest ask */
    private List<PriceLevel> asks;
    /** buy orders: index 0 = best bid (highest price), index 9 = lowest bid */
    private List<PriceLevel> bids;
    private long totalAskQty;
    private long totalBidQty;
    private boolean mock;

    @Data
    public static class PriceLevel {
        private long price;
        private long qty;

        public PriceLevel(long price, long qty) {
            this.price = price;
            this.qty = qty;
        }
    }
}
