package com.ssafy.backend.domain.quiz.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class QuizSubmitRequest {
    private Long quizId;
    /** 유저가 선택한 답 (A/B/C/D) */
    private String selectedAnswer;
}
