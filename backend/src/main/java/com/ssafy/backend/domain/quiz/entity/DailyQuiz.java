package com.ssafy.backend.domain.quiz.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * 데일리 퀴즈 문제 엔티티
 * type: OX | MULTIPLE_CHOICE | TERM_MATCH
 */
@Entity
@Table(name = "daily_quiz")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DailyQuiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** OX, MULTIPLE_CHOICE, TERM_MATCH */
    @Column(nullable = false, length = 20)
    private String type;

    /** 질문 내용 */
    @Column(nullable = false, length = 500)
    private String question;

    /** 보기 A (OX: "O") */
    @Column(name = "option_a", length = 200)
    private String optionA;

    /** 보기 B (OX: "X") */
    @Column(name = "option_b", length = 200)
    private String optionB;

    /** 보기 C (4지선다/용어만 사용) */
    @Column(name = "option_c", length = 200)
    private String optionC;

    /** 보기 D (4지선다/용어만 사용) */
    @Column(name = "option_d", length = 200)
    private String optionD;

    /** 정답 (A/B/C/D) */
    @Column(name = "correct_answer", nullable = false, length = 1)
    private String correctAnswer;

    /** 해설 */
    @Column(nullable = false, length = 500)
    private String explanation;

    /** BEGINNER, ELEMENTARY */
    @Column(nullable = false, length = 20)
    private String difficulty;

    /** 활성 여부 */
    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;
}
