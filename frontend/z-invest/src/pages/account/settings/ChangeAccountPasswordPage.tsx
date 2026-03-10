import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const PASSWORD_LENGTH = 4;

const keypadDigits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

const ChangeAccountPasswordPage = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");

  const appendDigit = (digit: string) => {
    setPassword((prev) => {
      if (prev.length >= PASSWORD_LENGTH) return prev;
      return `${prev}${digit}`;
    });
  };

  const handleBackspace = () => {
    setPassword((prev) => prev.slice(0, -1));
  };

  const dots = Array.from(
    { length: PASSWORD_LENGTH },
    (_, idx) => idx < password.length,
  );

  useEffect(() => {
    if (password.length < PASSWORD_LENGTH) return;

    const timeoutId = window.setTimeout(() => {
      setPassword("");
      navigate(-1);
    }, 150);

    return () => window.clearTimeout(timeoutId);
  }, [navigate, password]);

  return (
    <section className="relative flex min-h-[calc(100vh-56px)] flex-col overflow-hidden bg-[#F8F8FA]">
      <main className="flex flex-1 flex-col items-center px-6 pb-8 pt-10 text-center">
        <div className="w-full max-w-md">
          <h2 className="mb-3 text-[28px] font-extrabold leading-[1.35] tracking-[-0.04em] text-[#202435]">
            새로운 비밀번호 4자리를
            <br />
            입력해 주세요.
          </h2>
          <p className="mb-14 text-[14px] font-medium text-[#7B8296]">
            비밀번호 확인을 위해 한 번 더 입력해 주세요.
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
