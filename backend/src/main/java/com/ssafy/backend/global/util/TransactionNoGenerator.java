package com.ssafy.backend.global.util;

import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * institutionTransactionUniqueNo 생성기
 * 형식: yyyyMMddHHmmss(14자리) + 순번(6자리) = 20자리
 * AtomicInteger로 동일 초 내 중복 방지
 */
@Component
public class TransactionNoGenerator {

    private static final DateTimeFormatter DATE_FORMATTER =
            DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    private static final AtomicInteger SEQUENCE = new AtomicInteger(0);

    public String generate() {
        return generate(LocalDateTime.now());
    }

    public String generate(LocalDateTime dateTime) {
        String datePart = dateTime.format(DATE_FORMATTER); // 14자리
        int seq = SEQUENCE.getAndIncrement() % 1_000_000;
        String seqPart = String.format("%06d", seq);                  // 6자리
        return datePart + seqPart;                                     // 20자리
    }
}
