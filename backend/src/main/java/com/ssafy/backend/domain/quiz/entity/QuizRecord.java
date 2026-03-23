package com.ssafy.backend.domain.quiz.entity;

import com.ssafy.backend.domain.auth.entity.AppUser;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 유저별 데일리 퀴즈 풀이 기록
 */
@Entity
@Table(name = "quiz_record",
        uniqueConstraints = @UniqueConstraint(columnNames = {"app_user_id", "quiz_date"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuizRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "app_user_id", nullable = false)
    private AppUser appUser;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "quiz_id", nullable = false)
    private DailyQuiz quiz;

    /** 유저가 선택한 답 (A/B/C/D) */
    @Column(name = "selected_answer", nullable = false, length = 1)
    private String selectedAnswer;

    /** 정답 여부 */
    @Column(nullable = false)
    private boolean correct;

    /** 퀴즈를 푼 날짜 (1일 1회 제한 기준) */
    @Column(name = "quiz_date", nullable = false)
    private LocalDate quizDate;

    @Column(name = "answered_at", nullable = false)
    private LocalDateTime answeredAt;

    @PrePersist
    void prePersist() {
        if (answeredAt == null) {
            answeredAt = LocalDateTime.now();
        }
        if (quizDate == null) {
            quizDate = LocalDate.now();
        }
    }
}
