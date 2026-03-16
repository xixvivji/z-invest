import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const PASSWORD_LENGTH = 4;
const MOCK_CURRENT_PASSWORD = "1234";

type PasswordStep = "current" | "new" | "confirm" | "done";

const keypadDigits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

const ChangeAccountPasswordPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<PasswordStep>("current");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackType, setFeedbackType] = useState<"error" | "success" | null>(
    null,
  );

  const stepText = {
    current: {
      title: "현재 비밀번호 4자리를",
      subtitle: "입력해 주세요.",
      description: "등록된 비밀번호를 먼저 확인할게요.",
    },
    new: {
      title: "새로운 비밀번호 4자리를",
      subtitle: "입력해 주세요.",
      description: "현재 비밀번호와 다른 번호로 설정해 주세요.",
    },
    confirm: {
      title: "새 비밀번호를 한 번 더",
      subtitle: "입력해 주세요.",
      description: "확인을 위해 동일한 번호를 다시 입력해 주세요.",
    },
    done: {
      title: "비밀번호 변경이",
      subtitle: "완료되었어요.",
      description: "잠시 후 이전 화면으로 이동합니다.",
    },
  } as const;

  const currentStepText = stepText[step];

  const handleCompletedPassword = (value: string) => {
    if (step === "current") {
      if (value === MOCK_CURRENT_PASSWORD) {
        setStep("new");
        setPassword("");
        setFeedbackMessage("");
        setFeedbackType(null);
      } else {
        setPassword("");
        setFeedbackMessage("현재 비밀번호가 일치하지 않습니다.");
        setFeedbackType("error");
      }

      return;
    }

    if (step === "new") {
      if (value === MOCK_CURRENT_PASSWORD) {
        setPassword("");
        setFeedbackMessage("현재 비밀번호와 다른 번호를 입력해 주세요.");
        setFeedbackType("error");
        return;
      }

      setNewPassword(value);
      setStep("confirm");
      setPassword("");
      setFeedbackMessage("");
      setFeedbackType(null);
      return;
    }

    if (step === "confirm") {
      if (value === newPassword) {
        setStep("done");
        setPassword("");
        setFeedbackMessage("비밀번호가 변경되었습니다.");
        setFeedbackType("success");
      } else {
        setPassword("");
        setFeedbackMessage(
          "새 비밀번호가 일치하지 않습니다. 다시 입력해 주세요.",
        );
        setFeedbackType("error");
      }
    }
  };

  const appendDigit = (digit: string) => {
    if (step === "done") return;
    if (feedbackType === "error") {
      setFeedbackMessage("");
      setFeedbackType(null);
    }

    setPassword((prev) => {
      if (prev.length >= PASSWORD_LENGTH) return prev;
      const next = `${prev}${digit}`;

      if (next.length === PASSWORD_LENGTH) {
        handleCompletedPassword(next);
      }

      return next;
    });
  };

  const handleBackspace = () => {
    if (step === "done") return;
    setPassword((prev) => prev.slice(0, -1));
  };

  const dots = Array.from(
    { length: PASSWORD_LENGTH },
    (_, idx) => idx < password.length,
  );

  useEffect(() => {
    if (step !== "done") return;

    const timeoutId = window.setTimeout(() => {
      navigate(-1);
    }, 700);

    return () => window.clearTimeout(timeoutId);
  }, [navigate, step]);

  return (
    <section className="relative flex min-h-[calc(100vh-56px)] flex-col overflow-hidden bg-white">
      <main className="flex flex-1 flex-col items-center px-6 pb-8 pt-10 text-center">
        <div className="w-full max-w-md">
          <h2 className="mb-3 text-[28px] font-medium leading-[1.35] tracking-[-0.04em] text-primary">
            {currentStepText.title}
            <br />
            {currentStepText.subtitle}
          </h2>
          <p className="mb-14 text-[14px] font-medium text-[#7B8296]">
            {currentStepText.description}
          </p>

          <p
            className={`mb-6 min-h-5 text-[13px] font-medium ${
              feedbackType === "error"
                ? "text-red"
                : feedbackType === "success"
                  ? "text-secondary"
                  : "text-transparent"
            }`}
          >
            {feedbackMessage || "placeholder"}
          </p>

          <div className="mb-10 flex justify-center gap-5">
            {dots.map((filled, idx) => (
              <div
                key={idx}
                className={`h-4 w-4 rounded-full transition-colors ${
                  filled ? "bg-primary" : "bg-primary/20"
                }`}
              />
            ))}
          </div>
        </div>
      </main>

      <section className="w-full rounded-t-[28px] bg-white px-6 pb-8 pt-5 shadow-[0_-14px_32px_rgba(29,33,52,0.08)]">
        <div className="mx-auto grid max-w-[280px] grid-cols-3 gap-y-1">
          {keypadDigits.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => appendDigit(key)}
              className="flex items-center justify-center rounded-2xl py-3 text-[24px] font-bold text-[#1F2335] active:scale-95"
            >
              {key}
            </button>
          ))}

          <div className="flex items-center justify-center py-3" />

          <button
            type="button"
            onClick={() => appendDigit("0")}
            className="flex items-center justify-center rounded-2xl py-3 text-[24px] font-bold text-[#1F2335] active:scale-95"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            className="flex items-center justify-center rounded-2xl py-3 text-[#9AA1B5] active:scale-95"
            aria-label="삭제"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 4H8l-5 8 5 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Z" />
              <path d="m10 9 5 6" />
              <path d="m15 9-5 6" />
            </svg>
          </button>
        </div>
      </section>
    </section>
  );
};

export default ChangeAccountPasswordPage;
