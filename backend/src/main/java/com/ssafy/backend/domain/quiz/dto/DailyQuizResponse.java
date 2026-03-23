package com.ssafy.backend.domain.quiz.dto;

import com.ssafy.backend.domain.quiz.entity.DailyQuiz;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class DailyQuizResponse {
    private Long quizId;
    private String type;
    private String question;
    private String optionA;
    private String optionB;
    private String optionC;
    private String optionD;
    private String difficulty;

    public static DailyQuizResponse from(DailyQuiz quiz) {
        return DailyQuizResponse.builder()
                .quizId(quiz.getId())
                .type(quiz.getType())
                .question(quiz.getQuestion())
                .optionA(quiz.getOptionA())
                .optionB(quiz.getOptionB())
                .optionC(quiz.getOptionC())
                .optionD(quiz.getOptionD())
                .difficulty(quiz.getDifficulty())
                .build();
    }
}
