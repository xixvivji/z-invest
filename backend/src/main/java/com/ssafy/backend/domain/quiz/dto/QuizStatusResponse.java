package com.ssafy.backend.domain.quiz.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class QuizStatusResponse {
    /** 오늘 이미 풀었는지 여부 */
    private boolean completedToday;
    /** 정답 여부 (오늘 풀지 않은 경우 null) */
    private Boolean correct;
    /** 남은 수수료 무료 거래 횟수 */
    private int feeDiscountCount;
}
