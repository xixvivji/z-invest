package com.ssafy.backend.global.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 수시입출금 API 공통 요청 Header
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SsafyRequestHeader {
    private String apiName;
    private String transmissionDate;
    private String transmissionTime;
    private String institutionCode;
    private String fintechAppNo;
    private String apiServiceCode;
    private String institutionTransactionUniqueNo;
    private String apiKey;
    private String userKey; // userKey 필요 없는 API는 null
}
