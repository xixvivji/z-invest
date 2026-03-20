package com.ssafy.backend.domain.account.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "거래내역 상세 조회 요청")
public class TransactionHistoryDetailRequest extends AccountRequest {

    @NotBlank
    @Schema(description = "거래 고유 번호", example = "20260320123456000001")
    private String transactionUniqueNo;
}
