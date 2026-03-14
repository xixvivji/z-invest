package com.ssafy.backend.domain.stock.dto;

import com.ssafy.backend.domain.stock.entity.Stock;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "종목 상세 응답")
public class StockDetailResponse {

    @Schema(description = "종목 코드", example = "005930")
    private String code;

    @Schema(description = "종목명", example = "Samsung Electronics")
    private String name;

    @Schema(description = "표시용 이름", example = "Samsung Electronics (005930)")
    private String displayName;

    @Schema(description = "시장 구분", example = "KOSPI")
    private String market;

    @Schema(description = "업종", example = "IT Hardware")
    private String sector;

    @Schema(description = "활성 종목 여부", example = "true")
    private boolean active;

    @Schema(description = "통화", example = "KRW")
    private String currency;

    @Schema(description = "현재가 조회 가능 여부", example = "true")
    private boolean priceApiAvailable;

    @Schema(description = "지원 차트 interval 목록", example = "[\"DAILY\",\"MINUTE\"]")
    private List<String> supportedChartIntervals;

    @Schema(description = "일봉 제공 범위", example = "daily:2y")
    private String dailyChartScope;

    @Schema(description = "분봉 제공 범위", example = "minute:30d")
    private String minuteChartScope;

    public static StockDetailResponse from(Stock stock) {
        return StockDetailResponse.builder()
                .code(stock.getCode())
                .name(stock.getName())
                .displayName(stock.getName() + " (" + stock.getCode() + ")")
                .market(stock.getMarket().name())
                .sector(stock.getSector())
                .active(stock.isActive())
                .currency("KRW")
                .priceApiAvailable(true)
                .supportedChartIntervals(List.of(ChartInterval.DAILY.name(), ChartInterval.MINUTE.name()))
                .dailyChartScope("daily:2y")
                .minuteChartScope("minute:30d")
                .build();
    }
}
