package com.ssafy.backend.domain.account.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "계좌 해지 요청")
public class CloseAccountRequest extends AccountRequest {

    @Schema(description = "잔액 환불 계좌번호", example = "9999888877776666")
    private String refundAccountNo;
}
