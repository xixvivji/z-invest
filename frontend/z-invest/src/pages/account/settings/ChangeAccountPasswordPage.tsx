import { isAxiosError } from "axios";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { updateAccountPin } from "@/shared/api/account-open";
import { getMyProfile, type ProfileResponse } from "@/shared/api/profile";
import type { ApiResponse } from "@/shared/type/api";

const PASSWORD_LENGTH = 4;
const PRIMARY_ACCOUNT_ID = "primary-account";
const INVESTMENT_ACCOUNT_ID = "investment-account";

type PasswordStep = "current" | "new" | "confirm" | "done";
type AccountId = typeof PRIMARY_ACCOUNT_ID | typeof INVESTMENT_ACCOUNT_ID;

type AccountContext = {
  id: AccountId;
  accountNo: string;
  accountName: string;
};

type LoadableState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

const keypadDigits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

const initialAccountState: LoadableState<AccountContext> = {
  data: null,
  loading: true,
  error: null,
};

const isAccountId = (value: string | undefined): value is AccountId =>
  value === PRIMARY_ACCOUNT_ID || value === INVESTMENT_ACCOUNT_ID;

const getErrorMessage = (error: unknown) => {
  if (isAxiosError<ApiResponse<unknown>>(error)) {
    return error.response?.data?.message ?? "잠시 후 다시 시도해 주세요.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "잠시 후 다시 시도해 주세요.";
};

const resolveAccountContext = (
  profile: ProfileResponse,
  accountId: AccountId | null,
): AccountContext | null => {
  const selectedAccountId =
    accountId ??
    (profile.primaryAccount?.accountNo
      ? PRIMARY_ACCOUNT_ID
      : profile.investmentAccount?.investmentAccountNo
        ? INVESTMENT_ACCOUNT_ID
        : null);

  if (selectedAccountId === PRIMARY_ACCOUNT_ID && profile.primaryAccount?.accountNo) {
    return {
      id: PRIMARY_ACCOUNT_ID,
      accountNo: profile.primaryAccount.accountNo,
      accountName: profile.primaryAccount.accountName || "대표 계좌",
    };
  }

  if (
    selectedAccountId === INVESTMENT_ACCOUNT_ID &&
    profile.investmentAccount?.investmentAccountNo
  ) {
    return {
      id: INVESTMENT_ACCOUNT_ID,
      accountNo: profile.investmentAccount.investmentAccountNo,
      accountName: profile.investmentAccount.investmentAccountName || "투자 계좌",
    };
  }

  return null;
};

const ChangeAccountPasswordPage = () => {
  const navigate = useNavigate();
  const { accountId } = useParams();
  const [accountState, setAccountState] =
    useState<LoadableState<AccountContext>>(initialAccountState);
  const [step, setStep] = useState<PasswordStep>("current");
  const [password, setPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackType, setFeedbackType] = useState<"error" | "success" | null>(
    null,
  );

  const selectedAccountId = isAccountId(accountId) ? accountId : null;

  const stepText = useMemo(
    () => ({
      current: {
        title: "현재 비밀번호 4자리를",
        subtitle: "입력해 주세요.",
        description: accountState.data
          ? `${accountState.data.accountName}의 현재 계좌 비밀번호를 확인할게요.`
          : "등록된 비밀번호를 먼저 확인할게요.",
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
    }),
    [accountState.data],
  );

  const currentStepText = stepText[step];

  const resetPasswordFlow = (nextMessage = "") => {
    setStep("current");
    setPassword("");
    setCurrentPassword("");
    setNewPassword("");
    setFeedbackMessage(nextMessage);
    setFeedbackType(nextMessage ? "error" : null);
  };

  const loadAccountContext = useEffectEvent(async () => {
    setAccountState((current) => ({
      ...current,
      loading: true,
      error: null,
    }));

    try {
      const response = await getMyProfile();
      const resolved = resolveAccountContext(response.data, selectedAccountId);

      if (!resolved) {
        throw new Error("변경할 계좌 정보를 찾을 수 없습니다.");
      }

      setAccountState({
        data: resolved,
        loading: false,
        error: null,
      });
    } catch (error) {
      setAccountState({
        data: null,
        loading: false,
        error: getErrorMessage(error),
      });
    }
  });

  const submitPasswordChange = useEffectEvent(async (confirmedPassword: string) => {
    const account = accountState.data;

    if (!account) {
      resetPasswordFlow("변경할 계좌 정보를 다시 확인해 주세요.");
      return;
    }

    setIsSubmitting(true);

    try {
      await updateAccountPin({
        accountNo: account.accountNo,
        currentAccountPin: currentPassword,
        newAccountPin: confirmedPassword,
      });

      setStep("done");
      setPassword("");
      setFeedbackMessage("비밀번호가 변경되었습니다.");
      setFeedbackType("success");
    } catch (error) {
      resetPasswordFlow(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  });

  const handleCompletedPassword = async (value: string) => {
    if (step === "current") {
      setCurrentPassword(value);
      setStep("new");
      setPassword("");
      setFeedbackMessage("");
      setFeedbackType(null);
      return;
    }

    if (step === "new") {
      if (value === currentPassword) {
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
      if (value !== newPassword) {
        setPassword("");
        setFeedbackMessage(
          "새 비밀번호가 일치하지 않습니다. 다시 입력해 주세요.",
        );
        setFeedbackType("error");
        return;
      }

      setPassword("");
      await submitPasswordChange(value);
    }
  };

  const appendDigit = (digit: string) => {
    if (step === "done" || isSubmitting || accountState.loading || accountState.error) {
      return;
    }

    if (feedbackType === "error") {
      setFeedbackMessage("");
      setFeedbackType(null);
    }

    const next = `${password}${digit}`;

    if (next.length > PASSWORD_LENGTH) {
      return;
    }

    setPassword(next);

    if (next.length === PASSWORD_LENGTH) {
      void handleCompletedPassword(next);
    }
  };

  const handleBackspace = () => {
    if (step === "done" || isSubmitting) {
      return;
    }

    setPassword((prev) => prev.slice(0, -1));
  };

  const dots = Array.from(
    { length: PASSWORD_LENGTH },
    (_, idx) => idx < password.length,
  );

  useEffect(() => {
    void loadAccountContext();
  }, [selectedAccountId]);

  useEffect(() => {
    if (step !== "done") {
      return;
    }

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
          <p className="mb-6 text-[14px] font-medium text-[#7B8296]">
            {currentStepText.description}
          </p>

          {accountState.data ? (
            <p className="mb-8 text-[13px] font-semibold text-[#4B5163]">
              {accountState.data.accountName}
            </p>
          ) : null}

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

          {accountState.loading ? (
            <p className="mb-10 text-[13px] font-medium text-[#7B8296]">
              계좌 정보를 불러오는 중입니다.
            </p>
          ) : accountState.error ? (
            <div className="mb-10">
              <p className="text-[13px] font-medium text-red">
                {accountState.error}
              </p>
              <button
                type="button"
                onClick={() => void loadAccountContext()}
                className="mt-4 rounded-full bg-[#F3F1FF] px-4 py-2 text-[12px] font-bold text-primary"
              >
                다시 시도
              </button>
            </div>
          ) : (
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
          )}
        </div>
      </main>

      <section className="w-full rounded-t-[28px] bg-white px-6 pb-8 pt-5 shadow-[0_-14px_32px_rgba(29,33,52,0.08)]">
        <div className="mx-auto grid max-w-[280px] grid-cols-3 gap-y-1">
          {keypadDigits.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => appendDigit(key)}
              disabled={isSubmitting || accountState.loading || Boolean(accountState.error)}
              className="flex items-center justify-center rounded-2xl py-3 text-[24px] font-bold text-[#1F2335] active:scale-95 disabled:opacity-30"
            >
              {key}
            </button>
          ))}

          <div className="flex items-center justify-center py-3">
            {isSubmitting ? (
              <span className="text-[12px] font-semibold text-[#7B8296]">
                변경 중
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => appendDigit("0")}
            disabled={isSubmitting || accountState.loading || Boolean(accountState.error)}
            className="flex items-center justify-center rounded-2xl py-3 text-[24px] font-bold text-[#1F2335] active:scale-95 disabled:opacity-30"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            disabled={isSubmitting || accountState.loading || Boolean(accountState.error)}
            className="flex items-center justify-center rounded-2xl py-3 text-[#9AA1B5] active:scale-95 disabled:opacity-30"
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
