package com.ssafy.backend.domain.invest.stockaccount.dto;

import jakarta.validation.constraints.NotBlank;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "그룹 주식계좌 생성 요청")
public class CreateGroupStockAccountRequest {

    @NotBlank(message = "Group account nickname is required.")
    @Schema(description = "그룹 주식계좌 별칭", example = "우리 1팀 투자계좌")
    private String nickname;

    @NotBlank(message = "Linked cash account number is required.")
    @Schema(description = "연결할 그룹 현금계좌 번호", example = "9991234567890123")
    private String linkedCashAccountNo;
}
