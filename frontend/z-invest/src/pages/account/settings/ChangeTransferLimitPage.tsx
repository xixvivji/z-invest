import { isAxiosError } from "axios";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getTransferLimit,
  updateTransferLimit,
} from "@/shared/api/account-open";
import { getMyProfile, type ProfileResponse } from "@/shared/api/profile";
import type { ApiResponse } from "@/shared/type/api";
import { Button } from "@/shared/ui/button/Button";

const PRIMARY_ACCOUNT_ID = "primary-account";
const INVESTMENT_ACCOUNT_ID = "investment-account";

type AccountId = typeof PRIMARY_ACCOUNT_ID | typeof INVESTMENT_ACCOUNT_ID;

type AccountContext = {
  id: AccountId;
  accountNo: string;
  accountName: string;
  isTransferLimitSupported: boolean;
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

function formatNumberInput(value: string) {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return "";
  return new Intl.NumberFormat("ko-KR").format(Number(digits));
}

function formatAccountNumber(accountNumber: string) {
  const digitsOnly = accountNumber.replace(/\D/g, "");
  if (digitsOnly.length !== 16) {
    return accountNumber;
  }

  const grouped = digitsOnly.match(/.{1,4}/g);
  return grouped ? grouped.join("-") : digitsOnly;
}

const isAccountId = (value: string | undefined): value is AccountId =>
  value === PRIMARY_ACCOUNT_ID || value === INVESTMENT_ACCOUNT_ID;

const getErrorMessage = (error: unknown) => {
  if (isAxiosError<ApiResponse<unknown>>(error)) {
    return error.response?.data?.message ?? "이체 한도 정보를 처리하지 못했습니다.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "이체 한도 정보를 처리하지 못했습니다.";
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
      isTransferLimitSupported: true,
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
      isTransferLimitSupported: false,
    };
  }

  return null;
};

const ChangeTransferLimitPage = () => {
  const navigate = useNavigate();
  const { accountId } = useParams();

  const [accountState, setAccountState] =
    useState<LoadableState<AccountContext>>(initialAccountState);
  const [perTransfer, setPerTransfer] = useState("");
  const [dailyLimit, setDailyLimit] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackType, setFeedbackType] = useState<"error" | "success" | null>(
    null,
  );

  const selectedAccountId = isAccountId(accountId) ? accountId : null;

  const normalizedPerTransfer = useMemo(
    () => perTransfer.replace(/[^\d]/g, ""),
    [perTransfer],
  );
  const normalizedDailyLimit = useMemo(
    () => dailyLimit.replace(/[^\d]/g, ""),
    [dailyLimit],
  );

  const loadPageData = useEffectEvent(async () => {
    setAccountState((current) => ({
      ...current,
      loading: true,
      error: null,
    }));
    setFeedbackMessage("");
    setFeedbackType(null);

    try {
      const profileResponse = await getMyProfile();
      const resolved = resolveAccountContext(profileResponse.data, selectedAccountId);

      if (!resolved) {
        throw new Error("설정할 계좌 정보를 찾지 못했습니다.");
      }

      setAccountState({
        data: resolved,
        loading: false,
        error: null,
      });

      if (!resolved.isTransferLimitSupported) {
        setPerTransfer("");
        setDailyLimit("");
        return;
      }

      const limitResponse = await getTransferLimit(resolved.accountNo);
      setPerTransfer(formatNumberInput(limitResponse.oneTimeTransferLimit));
      setDailyLimit(formatNumberInput(limitResponse.dailyTransferLimit));
    } catch (error) {
      setAccountState({
        data: null,
        loading: false,
        error: getErrorMessage(error),
      });
    }
  });

  useEffect(() => {
    void loadPageData();
  }, [selectedAccountId]);

  const handleSubmit = async () => {
    const account = accountState.data;

    if (!account) {
      setFeedbackType("error");
      setFeedbackMessage("설정할 계좌 정보를 다시 확인해 주세요.");
      return;
    }

    if (!account.isTransferLimitSupported) {
      setFeedbackType("error");
      setFeedbackMessage("투자 계좌는 이체 한도 변경 대상이 아닙니다.");
      return;
    }

    if (!normalizedPerTransfer || !normalizedDailyLimit) {
      setFeedbackType("error");
      setFeedbackMessage("1회/1일 이체 한도를 모두 입력해 주세요.");
      return;
    }

    if (Number(normalizedPerTransfer) > Number(normalizedDailyLimit)) {
      setFeedbackType("error");
      setFeedbackMessage("1회 이체 한도는 1일 이체 한도보다 클 수 없습니다.");
      return;
    }

    try {
      setIsSubmitting(true);
      setFeedbackMessage("");
      setFeedbackType(null);

      await updateTransferLimit({
        accountNo: account.accountNo,
        oneTimeTransferLimit: normalizedPerTransfer,
        dailyTransferLimit: normalizedDailyLimit,
      });

      setFeedbackType("success");
      setFeedbackMessage("이체 한도가 변경되었습니다.");
      window.setTimeout(() => navigate(-1), 700);
    } catch (error) {
      setFeedbackType("error");
      setFeedbackMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="min-h-[calc(100vh-56px)] bg-white text-slate-900">
      <div className="mx-auto flex min-h-[calc(100vh-56px)] max-w-md flex-col bg-white">
        <main className="flex-1 overflow-y-auto px-5 py-6">
          {accountState.loading ? (
            <section className="rounded-[28px] border border-slate-100 bg-slate-50 p-5">
              <div className="h-5 w-32 animate-pulse rounded-full bg-white" />
              <div className="mt-4 h-12 w-full animate-pulse rounded-[20px] bg-white" />
              <div className="mt-4 h-12 w-full animate-pulse rounded-[20px] bg-white" />
            </section>
          ) : null}

          {!accountState.loading && accountState.error ? (
            <section className="rounded-[28px] border border-[#F1D4D4] bg-[#FFF7F7] p-5 text-center">
              <p className="text-[15px] font-semibold text-[#BF4D4D]">
                이체 한도 정보를 불러오지 못했습니다.
              </p>
              <p className="mt-2 text-[13px] leading-6 text-[#8F6161]">
                {accountState.error}
              </p>
              <Button
                type="button"
                width="fit"
                variant="secondary"
                onClick={() => void loadPageData()}
                className="mt-4 h-10 rounded-full px-4"
              >
                다시 시도
              </Button>
            </section>
          ) : null}

          {!accountState.loading && accountState.data ? (
            <>
              <section className="mb-8">
                <h2 className="mb-3 ml-1 text-sm font-semibold uppercase tracking-wider text-slate-500">
                  현재 이체 한도
                </h2>
                <div className="rounded-[28px] border border-primary/10 bg-primary/5 p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-2 text-white">
                      <svg
                        viewBox="0 0 24 24"
                        className="h-6 w-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 8h.01" />
                        <path d="M11 12h1v4h1" />
                      </svg>
                    </div>
                    <div className="flex flex-col">
                      <p className="text-[15px] font-semibold text-slate-900">
                        {accountState.data.accountName}
                      </p>
                      <p className="mt-1 text-[13px] text-slate-500">
                        {formatAccountNumber(accountState.data.accountNo)}
                      </p>
                      {accountState.data.isTransferLimitSupported ? (
                        <>
                          <p className="mt-4 text-lg font-bold text-slate-900">
                            1회 {perTransfer || "-"}원
                          </p>
                          <p className="text-lg font-bold text-slate-900">
                            1일 {dailyLimit || "-"}원
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            현재 설정된 이체 한도입니다.
                          </p>
                        </>
                      ) : (
                        <p className="mt-4 text-sm leading-6 text-slate-500">
                          투자 계좌는 일반 이체를 직접 수행하지 않아서 이체 한도
                          설정 대상이 아닙니다.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {feedbackMessage ? (
                <div
                  className={`mb-6 rounded-[20px] px-4 py-3 text-[13px] font-medium ${
                    feedbackType === "success"
                      ? "border border-[#D6ECD6] bg-[#F5FFF5] text-[#4B8F55]"
                      : "border border-[#F2D4D4] bg-[#FFF7F7] text-[#C15D5D]"
                  }`}
                >
                  {feedbackMessage}
                </div>
              ) : null}

              {accountState.data.isTransferLimitSupported ? (
                <section className="space-y-6">
                  <h2 className="mb-3 ml-1 text-sm font-semibold uppercase tracking-wider text-slate-500">
                    한도 변경 신청
                  </h2>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label
                        htmlFor="per-transfer"
                        className="ml-1 block text-sm font-semibold text-slate-700"
                      >
                        1회 이체 한도
                      </label>
                      <div className="relative">
                        <input
                          id="per-transfer"
                          type="text"
                          value={perTransfer}
                          onChange={(event) =>
                            setPerTransfer(formatNumberInput(event.target.value))
                          }
                          placeholder="변경할 금액을 입력해 주세요"
                          className="h-14 w-full rounded-[28px] border-2 border-slate-100 bg-slate-50 px-4 pr-12 text-lg font-medium text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:border-primary focus:ring-0"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 font-medium text-slate-500">
                          원
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="daily-limit"
                        className="ml-1 block text-sm font-semibold text-slate-700"
                      >
                        1일 이체 한도
                      </label>
                      <div className="relative">
                        <input
                          id="daily-limit"
                          type="text"
                          value={dailyLimit}
                          onChange={(event) =>
                            setDailyLimit(formatNumberInput(event.target.value))
                          }
                          placeholder="변경할 금액을 입력해 주세요"
                          className="h-14 w-full rounded-[28px] border-2 border-slate-100 bg-slate-50 px-4 pr-12 text-lg font-medium text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:border-primary focus:ring-0"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 font-medium text-slate-500">
                          원
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[28px] border border-slate-100 bg-slate-50 p-4">
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2 text-xs text-slate-500">
                        <span className="mt-0.5 text-[14px] text-primary">•</span>
                        <span>
                          현재 금융망 정책에 따라 한도 변경 요청이 거절될 수
                          있습니다.
                        </span>
                      </li>
                      <li className="flex items-start gap-2 text-xs text-slate-500">
                        <span className="mt-0.5 text-[14px] text-primary">•</span>
                        <span>
                          한도를 늘릴 때는 추가 본인 인증이나 금융망 검증이 필요할
                          수 있습니다.
                        </span>
                      </li>
                    </ul>
                  </div>
                </section>
              ) : null}
            </>
          ) : null}
        </main>

        <footer className="border-t border-slate-100 bg-white p-5">
          <Button
            type="button"
            width="full"
            onClick={() => void handleSubmit()}
            className="h-14 rounded-[28px] text-lg font-bold"
            disabled={
              isSubmitting ||
              !accountState.data?.isTransferLimitSupported ||
              !normalizedPerTransfer ||
              !normalizedDailyLimit
            }
          >
            {isSubmitting ? "변경 중..." : "한도 변경"}
          </Button>
        </footer>
      </div>
    </section>
  );
};

export default ChangeTransferLimitPage;
