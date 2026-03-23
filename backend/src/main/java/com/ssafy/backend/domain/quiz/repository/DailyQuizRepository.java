package com.ssafy.backend.domain.quiz.repository;

import com.ssafy.backend.domain.quiz.entity.DailyQuiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface DailyQuizRepository extends JpaRepository<DailyQuiz, Long> {

    long countByActiveTrue();

    /** 활성 퀴즈 중 랜덤 1개 선택 */
    @Query(value = "SELECT * FROM daily_quiz WHERE active = true ORDER BY RANDOM() LIMIT 1", nativeQuery = true)
    Optional<DailyQuiz> findRandomActive();
}
