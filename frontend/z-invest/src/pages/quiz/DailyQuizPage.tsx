import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  getTodayQuiz,
  getQuizStatus,
  submitQuiz,
  type DailyQuizResponse,
  type QuizSubmitResponse,
} from "@/shared/api/quiz";

type AnswerState = "idle" | "correct" | "wrong";

const DailyQuizPage = () => {
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<DailyQuizResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>("idle");
  const [result, setResult] = useState<QuizSubmitResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [currentFeeCount, setCurrentFeeCount] = useState<number>(0);

  const MAX_BENEFIT_COUNT = 9;

  useEffect(() => {
    getTodayQuiz()
      .then((res) => setQuiz(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
    getQuizStatus()
      .then((res) => setCurrentFeeCount(res.data.feeDiscountCount))
      .catch(() => {});
  }, []);

  const options = quiz
    ? [
        { label: "A", text: quiz.optionA },
        { label: "B", text: quiz.optionB },
        ...(quiz.optionC ? [{ label: "C", text: quiz.optionC }] : []),
        ...(quiz.optionD ? [{ label: "D", text: quiz.optionD }] : []),
      ]
    : [];

  const handleSelect = (label: string) => {
    if (answerState !== "idle") return;
    setSelected(label);
  };

  const handleSubmit = async () => {
    if (!quiz || !selected || submitting || answerState !== "idle") return;

    setSubmitting(true);
    try {
      const res = await submitQuiz({ quizId: quiz.quizId, selectedAnswer: selected });
      setResult(res.data);
      setAnswerState(res.data.correct ? "correct" : "wrong");

      // 2.5초 후 결과 화면 표시
      setTimeout(() => setShowResult(true), 2500);
    } catch {
      // 이미 풀었거나 에러
      navigate("/feed");
    } finally {
      setSubmitting(false);
    }
  };

  const getTypeLabel = (type: string) => {
    if (type === "OX") return "OX 문제";
    if (type === "MULTIPLE_CHOICE") return "4지선다";
    return "용어 맞추기";
  };

  const getTypeColor = (type: string) => {
    if (type === "OX") return "bg-blue-100 text-blue-700";
    if (type === "MULTIPLE_CHOICE") return "bg-purple-100 text-purple-700";
    return "bg-emerald-100 text-emerald-700";
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f7f8fc] gap-4 px-6">
        <p className="text-[16px] font-semibold text-[#4a4f63]">
          퀴즈를 불러오지 못했어요.
        </p>
        <button
          onClick={() => navigate("/feed")}
          className="rounded-full bg-primary px-6 py-3 text-[15px] font-bold text-white"
        >
          돌아가기
        </button>
      </div>
    );
  }

  // 최종 결과 화면
  if (showResult && result) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex min-h-screen flex-col items-center justify-center bg-[#f7f8fc] px-6 py-10"
      >
        <div className="w-full max-w-[420px] space-y-6">
          {/* 결과 카드 */}
          <div
            className={`rounded-3xl p-8 text-center shadow-lg ${
              result.correct
                ? "bg-[linear-gradient(135deg,#d1fae5,#a7f3d0)]"
                : "bg-[linear-gradient(135deg,#fee2e2,#fecaca)]"
            }`}
          >
            <div className="text-[64px]">{result.correct ? "🎉" : "😢"}</div>
            <h2
              className={`mt-3 text-[26px] font-extrabold ${
                result.correct ? "text-emerald-800" : "text-red-700"
              }`}
            >
              {result.correct ? "정답이에요!" : "아쉬워요!"}
            </h2>
            {result.correct && (() => {
              const earned = Math.min(
                result.rewardCount,
                Math.max(0, MAX_BENEFIT_COUNT - currentFeeCount),
              );
              return earned > 0 ? (
                <motion.p
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="mt-2 text-[15px] font-bold text-emerald-700"
                >
                  🎁 수수료 무료 거래권 {earned}회 획득!
                </motion.p>
              ) : (
                <motion.p
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="mt-2 text-[15px] font-bold text-emerald-700"
                >
                  수수료 혜택이 최대(9회)에 달했어요!
                </motion.p>
              );
            })()}
          </div>

          {/* 해설 */}
          <div className="rounded-2xl border border-[#e2e3e8] bg-white p-5 shadow-sm">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-wider text-[#9095a8]">
              해설
            </p>
            <p className="text-[14px] leading-6 text-[#2a2d40]">
              {result.explanation}
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#f4f5f8] px-4 py-2">
              <span className="text-[12px] font-medium text-[#6b7280]">
                정답:
              </span>
              <span className="text-[14px] font-extrabold text-primary">
                {result.correctAnswer}
              </span>
            </div>
          </div>

          {/* 남은 혜택 */}
          {Math.min(result.feeDiscountCount, MAX_BENEFIT_COUNT) > 0 && (
            <div className="flex items-center gap-3 rounded-2xl bg-[linear-gradient(135deg,#ede9fe,#ddd6fe)] px-5 py-4">
              <span className="text-[28px]">🏷️</span>
              <div>
                <p className="text-[13px] font-bold text-purple-700">
                  수수료 무료 거래 잔여
                </p>
                <p className="text-[20px] font-extrabold text-purple-900">
                  {Math.min(result.feeDiscountCount, MAX_BENEFIT_COUNT)}회
                </p>
              </div>
            </div>
          )}

          <button
            onClick={() => navigate("/feed")}
            className="h-14 w-full rounded-2xl bg-primary text-[17px] font-extrabold text-white shadow-lg active:scale-95 transition-transform"
          >
            피드로 돌아가기
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-[#f7f8fc]">
      {/* 정답/오답 오버레이 애니메이션 */}
      <AnimatePresence>
        {answerState === "correct" && (
          <motion.div
            key="correct-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-emerald-500/20"
          >
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1.2, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="flex flex-col items-center"
            >
              <div className="flex h-32 w-32 items-center justify-center rounded-full bg-emerald-500 shadow-2xl">
                <svg
                  className="h-20 w-20 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-4 text-[28px] font-extrabold text-emerald-700 drop-shadow-md"
              >
                정답!
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-1 text-[16px] font-bold text-emerald-600"
              >
                {(() => {
                  const earned = Math.min(
                    result?.rewardCount ?? 3,
                    Math.max(0, MAX_BENEFIT_COUNT - currentFeeCount),
                  );
                  return earned > 0
                    ? `🎁 수수료 무료 거래권 ${earned}회 획득!`
                    : "수수료 혜택이 최대(9회)에 달했어요!";
                })()}
              </motion.p>
              {/* 파티클 효과 */}
              {Array.from({ length: 8 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                  animate={{
                    opacity: 0,
                    x: (Math.cos((i * Math.PI * 2) / 8) * 120),
                    y: (Math.sin((i * Math.PI * 2) / 8) * 120),
                    scale: 0,
                  }}
                  transition={{ duration: 1, delay: i * 0.05 }}
                  className="absolute h-4 w-4 rounded-full"
                  style={{
                    backgroundColor: ["#34d399", "#a78bfa", "#fbbf24", "#f87171"][i % 4],
                  }}
                />
              ))}
            </motion.div>
          </motion.div>
        )}

        {answerState === "wrong" && (
          <motion.div
            key="wrong-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-red-500/20"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.2, 1] }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className="flex flex-col items-center"
            >
              <motion.div
                animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="flex h-32 w-32 items-center justify-center rounded-full bg-red-500 shadow-2xl"
              >
                <svg
                  className="h-20 w-20 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </motion.div>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-4 text-[28px] font-extrabold text-red-700 drop-shadow-md"
              >
                아쉬워요!
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-1 text-[16px] font-bold text-red-600"
              >
                정답: {result?.correctAnswer}
              </motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 헤더 */}
      <header className="flex items-center justify-between px-5 pt-12 pb-4">
        <button
          onClick={() => navigate("/feed")}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm active:scale-90 transition-transform"
        >
          <svg className="h-5 w-5 text-[#4a4f63]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-[17px] font-extrabold text-[#1d2033]">
          오늘의 주식 퀴즈
        </h1>
        <div className="h-10 w-10" />
      </header>

      <div className="flex flex-1 flex-col px-5 pb-8">
        {/* 퀴즈 타입 배지 + 진행 표시 */}
        <div className="mb-5 flex items-center gap-3">
          <span
            className={`rounded-full px-3 py-1.5 text-[12px] font-bold ${getTypeColor(quiz.type)}`}
          >
            {getTypeLabel(quiz.type)}
          </span>
          <span className="text-[12px] font-medium text-[#9095a8]">
            {quiz.difficulty === "BEGINNER" ? "⭐ 입문" : "⭐⭐ 초급"}
          </span>
        </div>

        {/* 캐릭터 + 질문 */}
        <div className="mb-6 rounded-3xl bg-white p-6 shadow-[0_8px_24px_rgba(118,125,190,0.10)]">
          <div className="mb-4 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[linear-gradient(135deg,#7D7BEF_0%,#A3D46F_100%)] text-[40px]">
              📈
            </div>
          </div>
          <p className="text-center text-[17px] font-bold leading-7 text-[#1d2033]">
            {quiz.question}
          </p>
        </div>

        {/* 보기 */}
        <div className="flex-1 space-y-3">
          {options.map((option) => {
            const isSelected = selected === option.label;
            const isCorrectOption = result?.correctAnswer === option.label;
            const showCorrect = answerState !== "idle" && isCorrectOption;
            const showWrong = answerState !== "idle" && isSelected && !isCorrectOption;

            return (
              <motion.button
                key={option.label}
                whileTap={{ scale: answerState === "idle" ? 0.97 : 1 }}
                onClick={() => handleSelect(option.label)}
                disabled={answerState !== "idle"}
                className={`relative w-full overflow-hidden rounded-2xl border-2 px-5 py-4 text-left transition-all duration-200 ${
                  showCorrect
                    ? "border-emerald-400 bg-emerald-50 shadow-[0_0_0_3px_rgba(52,211,153,0.3)]"
                    : showWrong
                    ? "border-red-400 bg-red-50 shadow-[0_0_0_3px_rgba(248,113,113,0.3)]"
                    : isSelected
                    ? "border-primary bg-[#f0f0fd] shadow-[0_0_0_3px_rgba(125,123,239,0.2)]"
                    : "border-[#e2e3e8] bg-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold ${
                      showCorrect
                        ? "bg-emerald-500 text-white"
                        : showWrong
                        ? "bg-red-500 text-white"
                        : isSelected
                        ? "bg-primary text-white"
                        : "bg-[#f0f0f5] text-[#6b7280]"
                    }`}
                  >
                    {showCorrect ? (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : showWrong ? (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    ) : (
                      option.label
                    )}
                  </div>
                  <span
                    className={`text-[15px] font-semibold leading-5 ${
                      showCorrect
                        ? "text-emerald-800"
                        : showWrong
                        ? "text-red-700"
                        : isSelected
                        ? "text-primary"
                        : "text-[#2a2d40]"
                    }`}
                  >
                    {option.text}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* 제출 버튼 */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSubmit}
          disabled={!selected || submitting || answerState !== "idle"}
          className={`mt-6 h-14 w-full rounded-2xl text-[17px] font-extrabold transition-all ${
            selected && answerState === "idle"
              ? "bg-primary text-white shadow-[0_8px_20px_rgba(125,123,239,0.4)] active:scale-95"
              : "bg-[#e2e3e8] text-[#9095a8] cursor-not-allowed"
          }`}
        >
          {submitting ? "확인 중..." : "정답 확인"}
        </motion.button>
      </div>
    </div>
  );
};

export default DailyQuizPage;
