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

    @Schema(description = "종목코드", example = "005930")
    private String code;

    @Schema(description = "종목명", example = "삼성전자")
    private String name;

    @Schema(description = "화면 표시용 종목명", example = "삼성전자 (005930)")
    private String displayName;

    @Schema(description = "시장 구분", example = "KOSPI")
    private String market;

    @Schema(description = "업종명", example = "IT Hardware")
    private String sector;

    @Schema(description = "활성 종목 여부", example = "true")
    private boolean active;

    @Schema(description = "통화 코드", example = "KRW")
    private String currency;

    @Schema(description = "현재가 API 조회 가능 여부", example = "true")
    private boolean priceApiAvailable;

    @Schema(description = "지원 차트 구간 목록", example = "[\"DAILY\", \"MINUTE\"]")
    private List<String> supportedChartIntervals;

    @Schema(description = "일봉 조회 가능 범위", example = "daily:2y")
    private String dailyChartScope;

    @Schema(description = "분봉 조회 가능 범위", example = "minute:30d")
    private String minuteChartScope;

    @Schema(description = "시가총액", example = "438000000000000")
    private long marketCap;

    @Schema(description = "주가수익비율(PER)", example = "18.42")
    private double per;

    @Schema(description = "주가순자산비율(PBR)", example = "1.42")
    private double pbr;

    @Schema(description = "주당순이익(EPS)", example = "3998")
    private long eps;

    @Schema(description = "주당순자산(BPS)", example = "51822")
    private long bps;

    @Schema(description = "52주 최고가", example = "81000")
    private long fiftyTwoWeekHighPrice;

    @Schema(description = "52주 최저가", example = "61000")
    private long fiftyTwoWeekLowPrice;

    @Schema(description = "영업이익률(%)", example = "12.35")
    private Double operatingProfitMargin;

    @Schema(description = "전일 종가", example = "72300")
    private long previousClosePrice;

    @Schema(description = "누적 거래대금", example = "1134023400000")
    private long tradingValue;

    @Schema(description = "외국인 순매수 수량", example = "120340")
    private long foreignNetBuyQuantity;

    @Schema(description = "기관 순매수 수량", example = "53210")
    private long institutionNetBuyQuantity;

    public static StockDetailResponse from(Stock stock, StockPriceResponse price) {
        return StockDetailResponse.builder()
                .code(stock.getCode())
                .name(stock.getName())
                .displayName(stock.getName() + " (" + stock.getCode() + ")")
                .market(stock.getMarket().name())
                .sector(stock.getSector())
                .active(stock.isActive())
                .currency("KRW")
                .priceApiAvailable(true)
                .supportedChartIntervals(List.of(
                        ChartInterval.ONE_MINUTE.name(),
                        ChartInterval.FIVE_MINUTE.name(),
                        ChartInterval.FIFTEEN_MINUTE.name(),
                        ChartInterval.DAILY.name(),
                        ChartInterval.WEEKLY.name(),
                        ChartInterval.MONTHLY.name()
                ))
                .dailyChartScope("daily:2y")
                .minuteChartScope("minute:30d")
                .marketCap(price.getMarketCap())
                .per(price.getPer())
                .pbr(price.getPbr())
                .eps(price.getEps())
                .bps(price.getBps())
                .fiftyTwoWeekHighPrice(price.getFiftyTwoWeekHighPrice())
                .fiftyTwoWeekLowPrice(price.getFiftyTwoWeekLowPrice())
                .operatingProfitMargin(stock.getOperatingProfitMargin())
                .previousClosePrice(price.getPreviousClosePrice())
                .tradingValue(price.getTradingValue())
                .foreignNetBuyQuantity(price.getForeignNetBuyQuantity())
                .institutionNetBuyQuantity(price.getInstitutionNetBuyQuantity())
                .build();
    }
}
