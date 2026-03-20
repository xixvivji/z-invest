package com.ssafy.backend.global.util;

import com.ssafy.backend.global.config.SsafyApiProperties;
import com.ssafy.backend.global.dto.SsafyRequestHeader;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

/**
 * 수시입출금 API 공통 Header 빌더
 */
@Component
@RequiredArgsConstructor
public class HeaderBuilder {

    private final SsafyApiProperties props;
    private final TransactionNoGenerator txNoGen;

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HHmmss");
    private static final ZoneId KST = ZoneId.of("Asia/Seoul");

    /** userKey 없는 API용 (상품 등록/조회) */
    public SsafyRequestHeader build(String apiName) {
        return buildInternal(apiName, null);
    }

    /** userKey 필요한 API용 */
    public SsafyRequestHeader buildWithUserKey(String apiName, String userKey) {
        return buildInternal(apiName, userKey);
    }

    private SsafyRequestHeader buildInternal(String apiName, String userKey) {
        LocalDateTime now = LocalDateTime.now(KST);
        return SsafyRequestHeader.builder()
                .apiName(apiName)
                .transmissionDate(now.format(DATE_FMT))
                .transmissionTime(now.format(TIME_FMT))
                .institutionCode(props.getInstitutionCode())
                .fintechAppNo(props.getFintechAppNo())
                .apiServiceCode(apiName)
                .institutionTransactionUniqueNo(txNoGen.generate(now))
                .apiKey(props.getApiKey())
                .userKey(userKey)
                .build();
    }
}
