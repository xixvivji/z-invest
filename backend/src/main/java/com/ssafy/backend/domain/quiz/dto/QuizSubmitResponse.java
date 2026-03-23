package com.ssafy.backend.domain.quiz.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class QuizSubmitResponse {
    private boolean correct;
    private String correctAnswer;
    private String explanation;
    /** 정답 시 부여된 무료 거래 횟수 (오답 시 0) */
    private int rewardCount;
    /** 현재 남은 수수료 무료 거래 횟수 */
    private int feeDiscountCount;
}
