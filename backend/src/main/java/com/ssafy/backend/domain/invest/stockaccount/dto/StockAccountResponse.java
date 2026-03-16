package com.ssafy.backend.domain.invest.stockaccount.dto;

import com.ssafy.backend.domain.invest.stockaccount.entity.StockAccount;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class StockAccountResponse {
    private Long stockAccountId;
    private String type;
    private String status;
    private String accountNumber;
    private String nickname;
    private String linkedCashAccountNo;

    public static StockAccountResponse from(StockAccount stockAccount) {
        return StockAccountResponse.builder()
                .stockAccountId(stockAccount.getId())
                .type(stockAccount.getType().name())
                .status(stockAccount.getStatus().name())
                .accountNumber(stockAccount.getAccountNumber())
                .nickname(stockAccount.getNickname())
                .linkedCashAccountNo(stockAccount.getLinkedCashAccountNo())
                .build();
    }
}
