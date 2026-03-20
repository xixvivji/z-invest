package com.ssafy.backend.domain.account.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "거래내역 조회 요청")
public class TransactionHistoryRequest extends AccountRequest {

    @NotBlank
    @Schema(description = "조회 시작일", example = "20260301")
    private String startDate;

    @NotBlank
    @Schema(description = "조회 종료일", example = "20260320")
    private String endDate;

    @Schema(description = "거래 구분. A=전체(기본값), M=입금, D=출금", example = "A")
    private String transactionType;

    @Schema(description = "정렬 방향. 기본값 DESC", example = "DESC")
    private String orderByType;
}
