package com.ssafy.backend.domain.quiz.repository;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.quiz.entity.QuizRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;

public interface QuizRecordRepository extends JpaRepository<QuizRecord, Long> {

    Optional<QuizRecord> findByAppUserAndQuizDate(AppUser appUser, LocalDate quizDate);

    boolean existsByAppUserAndQuizDate(AppUser appUser, LocalDate quizDate);
}
