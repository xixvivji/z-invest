package com.ssafy.backend.domain.quiz.service;

import com.ssafy.backend.domain.auth.entity.AppUser;
import com.ssafy.backend.domain.auth.repository.AppUserRepository;
import com.ssafy.backend.domain.auth.service.AppUserResolver;
import com.ssafy.backend.domain.quiz.dto.DailyQuizResponse;
import com.ssafy.backend.domain.quiz.dto.QuizStatusResponse;
import com.ssafy.backend.domain.quiz.dto.QuizSubmitRequest;
import com.ssafy.backend.domain.quiz.dto.QuizSubmitResponse;
import com.ssafy.backend.domain.quiz.entity.DailyQuiz;
import com.ssafy.backend.domain.quiz.entity.QuizRecord;
import com.ssafy.backend.domain.quiz.repository.DailyQuizRepository;
import com.ssafy.backend.domain.quiz.repository.QuizRecordRepository;
import com.ssafy.backend.global.exception.BusinessException;
import com.ssafy.backend.global.exception.ErrorCode;
import com.ssafy.backend.global.exception.NotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class DailyQuizService {

    private static final int REWARD_TRADES = 3;

    private final DailyQuizRepository dailyQuizRepository;
    private final QuizRecordRepository quizRecordRepository;
    private final AppUserRepository appUserRepository;
    private final AppUserResolver appUserResolver;

    /** 오늘의 퀴즈 1개 조회 (랜덤). 이미 풀었어도 조회는 허용 */
    @Transactional(readOnly = true)
    public DailyQuizResponse getTodayQuiz(String userId) {
        DailyQuiz quiz = dailyQuizRepository.findRandomActive()
                .orElseThrow(() -> new NotFoundException("No active quiz available."));
        return DailyQuizResponse.from(quiz);
    }

    /** 오늘 퀴즈 완료 여부 및 혜택 잔여 횟수 조회 */
    @Transactional(readOnly = true)
    public QuizStatusResponse getStatus(String userId) {
        AppUser appUser = appUserResolver.resolve(userId);
        LocalDate today = LocalDate.now();
        var record = quizRecordRepository.findByAppUserAndQuizDate(appUser, today);

        return QuizStatusResponse.builder()
                .completedToday(record.isPresent())
                .correct(record.map(QuizRecord::isCorrect).orElse(null))
                .feeDiscountCount(appUser.getFeeDiscountCount())
                .build();
    }

    /** 퀴즈 제출 */
    @Transactional
    public QuizSubmitResponse submit(String userId, QuizSubmitRequest request) {
        AppUser appUser = appUserResolver.resolve(userId);
        LocalDate today = LocalDate.now();

        // 1일 1회 제한
        if (quizRecordRepository.existsByAppUserAndQuizDate(appUser, today)) {
            throw BusinessException.of(ErrorCode.CONFLICT, "오늘 이미 퀴즈를 풀었습니다.");
        }

        DailyQuiz quiz = dailyQuizRepository.findById(request.getQuizId())
                .orElseThrow(() -> new NotFoundException("Quiz not found."));

        boolean correct = quiz.getCorrectAnswer().equalsIgnoreCase(request.getSelectedAnswer());
        int reward = 0;

        if (correct) {
            reward = REWARD_TRADES;
            appUser.setFeeDiscountCount(appUser.getFeeDiscountCount() + reward);
            appUserRepository.save(appUser);
        }

        quizRecordRepository.save(QuizRecord.builder()
                .appUser(appUser)
                .quiz(quiz)
                .selectedAnswer(request.getSelectedAnswer().toUpperCase())
                .correct(correct)
                .quizDate(today)
                .build());

        return QuizSubmitResponse.builder()
                .correct(correct)
                .correctAnswer(quiz.getCorrectAnswer())
                .explanation(quiz.getExplanation())
                .rewardCount(reward)
                .feeDiscountCount(appUser.getFeeDiscountCount())
                .build();
    }
}
