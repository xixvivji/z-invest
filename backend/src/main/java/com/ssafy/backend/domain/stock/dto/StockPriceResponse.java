package com.ssafy.backend.domain.stock.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "종목 현재가 응답")
public class StockPriceResponse {

    @Schema(description = "종목코드", example = "005930")
    private String code;

    @Schema(description = "종목명", example = "삼성전자")
    private String name;

    @Schema(description = "현재가", example = "73500")
    private long currentPrice;

    @Schema(description = "전일 대비 가격", example = "1200")
    private long changePrice;

    @Schema(description = "전일 대비 방향", example = "UP")
    private String changeDirection;

    @Schema(description = "전일 대비 등락률", example = "1.66")
    private double changeRate;

    @Schema(description = "시가", example = "72100")
    private long openPrice;

    @Schema(description = "고가", example = "73800")
    private long highPrice;

    @Schema(description = "저가", example = "72000")
    private long lowPrice;

    @Schema(description = "전일 종가", example = "72300")
    private long previousClosePrice;

    @Schema(description = "누적 거래량", example = "15432012")
    private long volume;

    @Schema(description = "누적 거래대금", example = "1134023400000")
    private long tradingValue;

    @Schema(description = "외국인 순매수 수량", example = "120340")
    private long foreignNetBuyQuantity;

    @Schema(description = "기관 순매수 수량", example = "53210")
    private long institutionNetBuyQuantity;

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

    @Schema(description = "시세 데이터 출처", example = "KIS")
    private String source;

    @Schema(description = "조회 시각", example = "2026-03-17T10:15:00")
    private LocalDateTime asOf;
}
