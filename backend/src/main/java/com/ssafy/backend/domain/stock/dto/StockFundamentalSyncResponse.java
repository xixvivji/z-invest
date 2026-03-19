package com.ssafy.backend.domain.stock.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "종목 펀더멘털 지표 동기화 결과")
public class StockFundamentalSyncResponse {

    @Schema(description = "시장 구분", example = "KOSPI")
    private String market;

    @Schema(description = "요청 종목코드(전체면 null)", example = "005930")
    private String requestedStockCode;

    @Schema(description = "처리 종목 수", example = "120")
    private int stockCount;

    @Schema(description = "52주 고저가 업데이트 건수", example = "120")
    private int fiftyTwoWeekUpdatedCount;

    @Schema(description = "영업이익률 업데이트 건수", example = "118")
    private int operatingProfitMarginUpdatedCount;

    @Schema(description = "최종 저장 건수", example = "120")
    private int savedCount;

    @Schema(description = "실행 시각", example = "2026-03-18T18:00:00")
    private LocalDateTime executedAt;
}
