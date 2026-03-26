import { isAxiosError } from "axios";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { updateAccountNickname } from "@/shared/api/account-open";
import { getMyProfile, type ProfileResponse } from "@/shared/api/profile";
import type { ApiResponse } from "@/shared/type/api";

const PRIMARY_ACCOUNT_ID = "primary-account";
const INVESTMENT_ACCOUNT_ID = "investment-account";
const ACCOUNT_NAME_MAX_LENGTH = 10;

type AccountId = typeof PRIMARY_ACCOUNT_ID | typeof INVESTMENT_ACCOUNT_ID;

type AccountContext = {
  id: AccountId;
  accountNo: string;
  accountName: string;
  profileImageUrl: string | null;
  profileName: string;
};

type LoadableState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

const initialAccountState: LoadableState<AccountContext> = {
  data: null,
  loading: true,
  error: null,
};

const isAccountId = (value: string | undefined): value is AccountId =>
  value === PRIMARY_ACCOUNT_ID || value === INVESTMENT_ACCOUNT_ID;

const maskAccountNumber = (accountNumber: string) => {
  const parts = accountNumber.split("-").filter(Boolean);

  if (parts.length >= 3) {
    return parts
      .map((part, index) =>
        index === parts.length - 2 ? "*".repeat(Math.min(part.length, 3)) : part,
      )
      .join("-");
  }

  const digitsOnly = accountNumber.replace(/\D/g, "");

  if (digitsOnly.length < 7) {
    return accountNumber;
  }

  return `${digitsOnly.slice(0, 3)}-${digitsOnly.slice(3, 6)}-***-${digitsOnly.slice(-3)}`;
};

const getErrorMessage = (error: unknown) => {
  if (isAxiosError<ApiResponse<unknown>>(error)) {
    return error.response?.data?.message ?? "잠시 후 다시 시도해 주세요.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "잠시 후 다시 시도해 주세요.";
};

const getProfileInitial = (name: string) => {
  const trimmedName = name.trim();

  if (!trimmedName) {
    return "U";
  }

  return Array.from(trimmedName)[0];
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
      profileImageUrl: profile.profileImageUrl ?? null,
      profileName: profile.name?.trim() || profile.userId || "User",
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
      profileImageUrl: profile.profileImageUrl ?? null,
      profileName: profile.name?.trim() || profile.userId || "User",
      accountNo: profile.investmentAccount.investmentAccountNo,
      accountName: profile.investmentAccount.investmentAccountName || "투자 계좌",
    };
  }

  return null;
};

const ChangeAccountNicknamePage = () => {
  const navigate = useNavigate();
  const { accountId } = useParams();
  const [accountState, setAccountState] =
    useState<LoadableState<AccountContext>>(initialAccountState);
  const [nickname, setNickname] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackType, setFeedbackType] = useState<"error" | "success" | null>(
    null,
  );

  const selectedAccountId = isAccountId(accountId) ? accountId : null;

  const previewTitle = useMemo(
    () => nickname.trim() || accountState.data?.accountName || "",
    [accountState.data?.accountName, nickname],
  );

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
        throw new Error("수정할 계좌 정보를 찾을 수 없습니다.");
      }

      setAccountState({
        data: resolved,
        loading: false,
        error: null,
      });
      setNickname(resolved.accountName);
    } catch (error) {
      setAccountState({
        data: null,
        loading: false,
        error: getErrorMessage(error),
      });
    }
  });

  useEffect(() => {
    void loadAccountContext();
  }, [selectedAccountId]);

  const handleSubmit = async () => {
    const account = accountState.data;
    const normalizedNickname = nickname.trim();

    if (!account) {
      setFeedbackMessage("수정할 계좌 정보를 다시 확인해 주세요.");
      setFeedbackType("error");
      return;
    }

    if (!normalizedNickname) {
      setFeedbackMessage("계좌 별명을 입력해 주세요.");
      setFeedbackType("error");
      return;
    }

    if (normalizedNickname === account.accountName.trim()) {
      setFeedbackMessage("현재 별명과 다른 이름을 입력해 주세요.");
      setFeedbackType("error");
      return;
    }

    setIsSubmitting(true);
    setFeedbackMessage("");
    setFeedbackType(null);

    try {
      await updateAccountNickname({
        accountNo: account.accountNo,
        accountName: normalizedNickname,
      });

      setFeedbackMessage("계좌 별명이 변경되었습니다.");
      setFeedbackType("success");

      window.setTimeout(() => {
        navigate(-1);
      }, 700);
    } catch (error) {
      setFeedbackMessage(getErrorMessage(error));
      setFeedbackType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="h-[calc(100dvh-56px)] overflow-hidden bg-white px-4 pb-8 pt-3 text-slate-900">
      <div className="mx-auto flex h-full max-w-[480px] flex-col overflow-hidden py-5">
        <main className="flex flex-1 flex-col gap-8">
          <section>
            {accountState.loading ? (
              <div className="rounded-[34px] border border-primary/5 bg-white p-6 shadow-[0_4px_20px_rgba(125,123,239,0.08)]">
                <div className="h-4 w-24 animate-pulse rounded-full bg-slate-100" />
                <div className="mt-4 h-7 w-36 animate-pulse rounded-full bg-slate-100" />
                <div className="mt-3 h-5 w-28 animate-pulse rounded-full bg-slate-100" />
              </div>
            ) : accountState.error ? (
              <div className="rounded-[28px] border border-[#F1D4D4] bg-[#FFF7F7] p-6 text-center shadow-[0_4px_20px_rgba(125,123,239,0.08)]">
                <p className="text-[14px] font-semibold text-[#BF4D4D]">
                  계좌 정보를 불러오지 못했어요.
                </p>
                <p className="mt-2 text-[13px] leading-6 text-[#8F6161]">
                  {accountState.error}
                </p>
                <button
                  type="button"
                  onClick={() => void loadAccountContext()}
                  className="mt-4 rounded-full bg-white px-4 py-2 text-[12px] font-bold text-[#BF4D4D]"
                >
                  다시 시도
                </button>
              </div>
            ) : accountState.data ? (
              <div className="flex items-center justify-between gap-4 rounded-[34px] border border-primary/5 bg-white p-6 shadow-[0_4px_20px_rgba(125,123,239,0.08)]">
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                    현재 정보
                  </p>
                  <p className="text-[22px] font-extrabold text-slate-900">
                    {previewTitle}
                  </p>
                  <p className="text-sm font-medium text-slate-500">
                    {maskAccountNumber(accountState.data.accountNo)}
                  </p>
                </div>
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-50 text-2xl font-bold text-primary shadow-inner">
                  {accountState.data.profileImageUrl ? (
                    <img
                      src={accountState.data.profileImageUrl}
                      alt={`${accountState.data.profileName} profile`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getProfileInitial(accountState.data.profileName)
                  )}
                </div>
              </div>
            ) : null}
          </section>

          <section className="flex flex-col gap-4">
            <label className="flex flex-col gap-2">
              <span className="ml-3 text-sm font-bold text-slate-600">
                새로운 계좌 별명
              </span>
              <div className="group relative">
                <input
                  type="text"
                  value={nickname}
                  maxLength={ACCOUNT_NAME_MAX_LENGTH}
                  onChange={(event) => {
                    setNickname(event.target.value);
                    if (feedbackType === "error") {
                      setFeedbackMessage("");
                      setFeedbackType(null);
                    }
                  }}
                  disabled={accountState.loading || Boolean(accountState.error) || isSubmitting}
                  className="box-border h-14 w-full rounded-[28px] border border-slate-200 bg-slate-50 px-5 pr-14 text-base font-medium text-slate-900 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-inset focus:ring-primary disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setNickname("")}
                  disabled={accountState.loading || Boolean(accountState.error) || isSubmitting}
                  className="absolute right-4 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-300/90 text-slate-50 hover:bg-slate-400 disabled:opacity-40"
                  aria-label="입력 지우기"
                >
                  <span className="text-[12px] leading-none">×</span>
                </button>
              </div>
              <div className="flex items-center justify-between gap-3 px-3">
                <p className="text-xs text-slate-400">
                  최대 10자 이내로 입력해 주세요.
                </p>
                <p className="text-xs font-medium text-slate-400">
                  {nickname.length}/{ACCOUNT_NAME_MAX_LENGTH}
                </p>
              </div>
            </label>

            <p
              className={`min-h-5 px-3 text-sm font-medium ${
                feedbackType === "error"
                  ? "text-red"
                  : feedbackType === "success"
                    ? "text-secondary"
                    : "text-transparent"
              }`}
            >
              {feedbackMessage || "placeholder"}
            </p>
          </section>
        </main>

        <footer className="bg-white pt-6">
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={accountState.loading || Boolean(accountState.error) || isSubmitting}
            className="h-14 w-full rounded-[24px] bg-primary font-bold text-white shadow-lg shadow-primary/20 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {isSubmitting ? "변경 중..." : "저장하기"}
          </button>
          <div className="h-3" />
        </footer>
      </div>
    </section>
  );
};

export default ChangeAccountNicknamePage;
