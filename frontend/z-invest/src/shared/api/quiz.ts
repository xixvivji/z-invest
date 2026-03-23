import base from "@/shared/api/base";
import type { ApiResponse } from "@/shared/type/api";

const QUIZ_ENDPOINT = "/v1/quiz";

export interface DailyQuizResponse {
  quizId: number;
  type: "OX" | "MULTIPLE_CHOICE" | "TERM_MATCH";
  question: string;
  optionA: string;
  optionB: string;
  optionC: string | null;
  optionD: string | null;
  difficulty: string;
}

export interface QuizStatusResponse {
  completedToday: boolean;
  correct: boolean | null;
  feeDiscountCount: number;
}

export interface QuizSubmitRequest {
  quizId: number;
  selectedAnswer: string;
}

export interface QuizSubmitResponse {
  correct: boolean;
  correctAnswer: string;
  explanation: string;
  rewardCount: number;
  feeDiscountCount: number;
}

export const getTodayQuiz = async (): Promise<
  ApiResponse<DailyQuizResponse>
> => {
  const { data } = await base.get<ApiResponse<DailyQuizResponse>>(
    `${QUIZ_ENDPOINT}/today`,
  );
  return data;
};

export const getQuizStatus = async (): Promise<
  ApiResponse<QuizStatusResponse>
> => {
  const { data } = await base.get<ApiResponse<QuizStatusResponse>>(
    `${QUIZ_ENDPOINT}/status`,
  );
  return data;
};

export const submitQuiz = async (
  request: QuizSubmitRequest,
): Promise<ApiResponse<QuizSubmitResponse>> => {
  const { data } = await base.post<ApiResponse<QuizSubmitResponse>>(
    `${QUIZ_ENDPOINT}/submit`,
    request,
  );
  return data;
};
