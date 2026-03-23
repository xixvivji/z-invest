package com.ssafy.backend.domain.quiz.controller;

import com.ssafy.backend.domain.quiz.dto.DailyQuizResponse;
import com.ssafy.backend.domain.quiz.dto.QuizStatusResponse;
import com.ssafy.backend.domain.quiz.dto.QuizSubmitRequest;
import com.ssafy.backend.domain.quiz.dto.QuizSubmitResponse;
import com.ssafy.backend.domain.quiz.service.DailyQuizService;
import com.ssafy.backend.global.response.ApiResponse;
import com.ssafy.backend.global.response.SuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/quiz")
@RequiredArgsConstructor
public class DailyQuizController {

    private final DailyQuizService dailyQuizService;

    /** 오늘의 퀴즈 조회 */
    @GetMapping("/today")
    public ResponseEntity<ApiResponse<DailyQuizResponse>> getTodayQuiz(
            @AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(ApiResponse.success(
                SuccessCode.OK, dailyQuizService.getTodayQuiz(userId)));
    }

    /** 오늘 퀴즈 완료 여부 + 혜택 잔여 횟수 */
    @GetMapping("/status")
    public ResponseEntity<ApiResponse<QuizStatusResponse>> getStatus(
            @AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(ApiResponse.success(
                SuccessCode.OK, dailyQuizService.getStatus(userId)));
    }

    /** 퀴즈 제출 */
    @PostMapping("/submit")
    public ResponseEntity<ApiResponse<QuizSubmitResponse>> submit(
            @AuthenticationPrincipal String userId,
            @RequestBody QuizSubmitRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                SuccessCode.OK, dailyQuizService.submit(userId, request)));
    }
}
