import { isAxiosError } from "axios";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTransferSetup } from "@/pages/transfer/shared/useTransferSetup";
import {
  buildTransferSearchParams,
  formatAccountNo,
  formatKRW,
  sanitizeAccountNo,
} from "@/pages/transfer/shared/transferUtils";
import {
  verifyTransferRecipient,
  type TransferRecentRecipientResponse,
  type TransferRecipientVerificationResponse,
} from "@/shared/api/transfers";
import type { ApiResponse } from "@/shared/type/api";

const ACCOUNT_NUMBER_LENGTH = 16;

type VerificationState = {
  loading: boolean;
  error: string | null;
  result: TransferRecipientVerificationResponse | null;
};

const initialVerificationState: VerificationState = {
  loading: false,
  error: null,
  result: null,
};

const getErrorMessage = (error: unknown) => {
  if (isAxiosError<ApiResponse<unknown>>(error)) {
    return (
      error.response?.data?.message ?? "수취인 정보를 확인하지 못했습니다."
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "수취인 정보를 확인하지 못했습니다.";
};

const TransferSelectPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    transferSetup,
    transferSetupLoading,
    transferSetupError,
    reloadTransferSetup,
  } = useTransferSetup();
  // 출금 계좌 선택 상태
  const [selectedAccountNo, setSelectedAccountNo] = useState<string>(
    searchParams.get("accountNo")?.trim() ?? "",
  );
  const [accountNoInput, setAccountNoInput] = useState("");
  const [verificationState, setVerificationState] = useState(
    initialVerificationState,
  );
  const lastVerifiedKeyRef = useRef("");

  const accounts = transferSetup?.accounts ?? [];
  const recentRecipients = transferSetup?.recentRecipients ?? [];
  const selectedAccount = useMemo(() => {
    if (accounts.length === 0) {
      return null;
    }

    return (
      accounts.find((account) => account.accountNo === selectedAccountNo) ??
      accounts[0]
    );
  }, [accounts, selectedAccountNo]);

  // accounts가 바뀔 때만 초기화 (selectedAccountNo는 의존성에서 제외)
  useEffect(() => {
    if (accounts.length === 0) return;
    setSelectedAccountNo((prev) => {
      // prev가 없거나, 계좌 목록에 없으면 첫 번째 계좌로 초기화
      if (!prev || !accounts.some((account) => account.accountNo === prev)) {
        return accounts[0].accountNo;
      }
      return prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accounts]);

  useEffect(() => {
    const verificationKey = `${selectedAccount?.accountNo ?? ""}:${accountNoInput}`;

    if (!accountNoInput) {
      lastVerifiedKeyRef.current = "";
      setVerificationState(initialVerificationState);
      return;
    }

    if (accountNoInput.length < ACCOUNT_NUMBER_LENGTH) {
      lastVerifiedKeyRef.current = "";
      setVerificationState({
        loading: false,
        error: null,
        result: null,
      });
      return;
    }

    if (selectedAccount?.accountNo === accountNoInput) {
      lastVerifiedKeyRef.current = verificationKey;
      setVerificationState({
        loading: false,
        error: "출금 계좌와 동일한 계좌로는 이체할 수 없습니다.",
        result: null,
      });
      return;
    }

    if (lastVerifiedKeyRef.current === verificationKey) {
      return;
    }

    let cancelled = false;
    const timeoutId = window.setTimeout(async () => {
      setVerificationState({
        loading: true,
        error: null,
        result: null,
      });

      try {
        const response = await verifyTransferRecipient(accountNoInput);

        if (cancelled) {
          return;
        }

        lastVerifiedKeyRef.current = verificationKey;

        if (!response.data.valid || !response.data.accountHolderName) {
          setVerificationState({
            loading: false,
            error: "조회된 수취인이 없습니다. 계좌번호를 다시 확인해주세요.",
            result: response.data,
          });
          return;
        }

        setVerificationState({
          loading: false,
          error: null,
          result: response.data,
        });
      } catch (error) {
        if (cancelled) {
          return;
        }

        lastVerifiedKeyRef.current = verificationKey;
        setVerificationState({
          loading: false,
          error: getErrorMessage(error),
          result: null,
        });
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [accountNoInput, selectedAccount?.accountNo]);

  const moveToAmount = (
    recipient: Pick<
      TransferRecentRecipientResponse,
      "accountNo" | "bankName" | "name"
    >,
  ) => {
    if (!selectedAccount) {
      return;
    }

    navigate(
      `/transfer/amount?${buildTransferSearchParams({
        mode: "transfer",
        accountNo: selectedAccount.accountNo,
        accountName: selectedAccount.accountName,
        recipientAccountNo: recipient.accountNo,
        recipientBankName: recipient.bankName,
        recipientName: recipient.name,
      })}`,
    );
  };

  const verifiedRecipient = verificationState.result;

  return (
    <section className="flex min-h-[calc(100vh-56px)] flex-col bg-white pb-10">
      <div className="px-6 pb-4 pt-7">
        <h2 className="text-[22px] font-semibold tracking-[-0.04em] text-[#202435]">
          어디로 보낼까요?
        </h2>
        <p className="mt-2 text-[14px] text-[#7A8395]">
          계좌번호를 입력하면 수취인을 바로 확인합니다.
        </p>
      </div>

      <div className="px-6">
        <p className="px-1 text-[13px] font-semibold text-[#7A8395]">
          출금 계좌
        </p>

        {transferSetupLoading ? (
          <div className="mt-3 grid gap-3">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="h-[80px] animate-pulse rounded-[24px] bg-[#F4F6FA]"
              />
            ))}
          </div>
        ) : null}

        {!transferSetupLoading && transferSetupError ? (
          <div className="mt-3 rounded-[24px] border border-[#F2D7D7] bg-[#FFF7F7] px-6 py-4">
            <p className="text-[15px] font-semibold text-[#B34A4A]">
              출금 계좌를 불러오지 못했습니다.
            </p>
            <p className="mt-2 text-[13px] leading-6 text-[#8C6060]">
              {transferSetupError}
            </p>
            <button
              type="button"
              onClick={() => void reloadTransferSetup()}
              className="mt-4 rounded-full bg-white px-6 py-2 text-[12px] font-bold text-[#B34A4A]"
            >
              다시 시도
            </button>
          </div>
        ) : null}

        {!transferSetupLoading && !transferSetupError && accounts.length > 0 ? (
          <div className="mt-3 flex flex-col gap-3 pb-1">
            {accounts.map((account) => {
              const isSelected =
                account.accountNo === selectedAccount?.accountNo;

              return (
                <button
                  key={account.accountNo}
                  type="button"
                  onClick={() => setSelectedAccountNo(account.accountNo)}
                  className={`w-full rounded-[24px] border px-5 py-3 text-left transition ${
                    isSelected
                      ? "border-secondary bg-secondary/10 shadow-[0_12px_24px_rgba(45,201,142,0.14)]"
                      : "border-[#E6EAF2] bg-white"
                  }`}
                >
                  <p className="text-[15px] font-bold text-[#232638]">
                    {account.accountName}
                  </p>
                  <p className="mt-2 text-[13px] text-[#7A8395]">
                    {formatAccountNo(account.accountNo)}
                  </p>
                  <p className="mt-3 text-[18px] font-extrabold text-[#1E2433]">
                    {formatKRW(account.balance)}
                  </p>
                </button>
              );
            })}
          </div>
        ) : null}

        {!transferSetupLoading && !transferSetupError ? (
          <button
            type="button"
            onClick={() => navigate("/transfer/amount?mode=deposit")}
            className="mt-4 flex w-full items-start justify-between rounded-[24px] border border-[#DDE7FF] bg-[#F5F8FF] px-5 py-3 text-left shadow-[0_10px_22px_rgba(80,100,248,0.08)] transition active:scale-[0.99]"
          >
            <div>
              <p className="text-[18px] font-extrabold tracking-[-0.03em] text-[#202435]">
                예수금 충전
              </p>
              <p className="mt-2 text-[13px] leading-6 text-[#6A7590]">
                연결된 입출금계좌에서 투자계좌 예수금으로 바로 충전합니다.
              </p>
            </div>
            <span className="mt-1 text-[18px] font-semibold text-[#6A7CFF]">
              ›
            </span>
          </button>
        ) : null}

        {!transferSetupLoading && !transferSetupError ? (
          <button
            type="button"
            onClick={() => navigate("/transfer/amount?mode=withdraw")}
            className="mt-3 flex w-full items-start justify-between rounded-[24px] border border-[#E6F1EA] bg-[#F6FCF8] px-5 py-3 text-left shadow-[0_10px_22px_rgba(45,201,142,0.08)] transition active:scale-[0.99]"
          >
            <div>
              <p className="text-[18px] font-extrabold tracking-[-0.03em] text-[#202435]">
                ?ÑŠì˜„æ€¨ê¾©ì¥– ì¶œê¸ˆí•˜ê¸°
              </p>
              <p className="mt-2 text-[13px] leading-6 text-[#6A7590]">
                ?ÑŠì˜„æ€¨ê¾©ì¥– ì˜ˆìˆ˜ê¸ˆì„ ì—°ê²°ëœ ìž…ì¶œê¸ˆê³„ì¢Œë¡œ ëŒë ¤ë³´ëƒ…ë‹ˆë‹¤.
              </p>
            </div>
            <span className="mt-1 text-[18px] font-semibold text-secondary">
              ??
            </span>
          </button>
        ) : null}

        {!transferSetupLoading && !transferSetupError ? (
          <button
            type="button"
            onClick={() => navigate("/transfer/amount?mode=withdraw")}
            className="mt-3 flex w-full items-start justify-between rounded-[24px] border border-[#E6F1EA] bg-[#F6FCF8] px-5 py-3 text-left shadow-[0_10px_22px_rgba(45,201,142,0.08)] transition active:scale-[0.99]"
          >
            <div>
              <p className="text-[18px] font-extrabold tracking-[-0.03em] text-[#202435]">
                예수금 출금하기
              </p>
              <p className="mt-2 text-[13px] leading-6 text-[#6A7590]">
                투자계좌에 있는 예수금을 연결된 입출금계좌로 다시 보낼 수 있어요.
              </p>
            </div>
            <span className="mt-1 text-[18px] font-semibold text-secondary">
              ??
            </span>
          </button>
        ) : null}
      </div>

      <div className="px-6 py-6">
        <div className="group flex h-14 items-center rounded-[24px] border border-[#E5E8F0] bg-white px-1 transition-all focus-within:border-primary">
          <input
            value={accountNoInput}
            onChange={(event) =>
              setAccountNoInput(sanitizeAccountNo(event.target.value))
            }
            inputMode="numeric"
            maxLength={ACCOUNT_NUMBER_LENGTH}
            placeholder="계좌번호 16자리를 입력하세요"
            className="h-full flex-1 border-none bg-transparent px-4 text-[15px] font-medium text-[#202435] placeholder:text-[#A3A9B9] focus:ring-0"
          />
          <span className="px-4 text-[#98A0B3] group-focus-within:text-primary">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
        </div>
      </div>

      <div className="flex-1 px-6">
        {!accountNoInput ? (
          <>
            <div className="px-3 pb-3">
              <h3 className="text-[16px] font-semibold text-[#202435]">
                최근 보낸 계좌
              </h3>
            </div>

            {recentRecipients.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-[#E2E6EE] bg-[#FAFBFD] px-6 py-8 text-center">
                <p className="text-[15px] font-semibold text-[#4C5568]">
                  최근 이체한 계좌가 없습니다.
                </p>
                <p className="mt-2 text-[13px] leading-6 text-[#7A8395]">
                  계좌번호를 직접 입력해 수취인을 조회해보세요.
                </p>
              </div>
            ) : (
              <div className="space-y-3 pb-8">
                {recentRecipients.map((recipient) => (
                  <button
                    key={`${recipient.accountNo}-${recipient.name}`}
                    type="button"
                    onClick={() => moveToAmount(recipient)}
                    className="flex w-full items-center gap-3 rounded-[24px] border border-[#EDF0F5] bg-[#FAFBFD] px-6 py-4 text-left"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E7F8EF] text-[16px] font-bold text-secondary">
                      {recipient.name.slice(0, 1)}
                    </div>
                    <div className="flex-1">
                      <p className="text-[16px] font-bold text-[#232638]">
                        {recipient.name}
                      </p>
                      <p className="mt-1 text-[13px] text-[#7A8395]">
                        {recipient.bankName}{" "}
                        {formatAccountNo(recipient.accountNo)}
                      </p>
                    </div>
                    <span className="text-[18px] text-[#A7AFC2]">›</span>
                  </button>
                ))}
              </div>
            )}
          </>
        ) : accountNoInput.length < ACCOUNT_NUMBER_LENGTH ? (
          <div className="rounded-[24px] border border-[#E9EDF4] bg-[#FAFBFD] px-6 py-6">
            <p className="text-[15px] font-semibold text-[#3A4154]">
              계좌번호를 모두 입력해주세요.
            </p>
            <p className="mt-2 text-[13px] text-[#7A8395]">
              현재 {accountNoInput.length}자리 입력되었습니다.
            </p>
          </div>
        ) : verificationState.loading ? (
          <div className="rounded-[24px] border border-[#E9EDF4] bg-[#FAFBFD] px-6 py-6">
            <p className="text-[15px] font-semibold text-[#3A4154]">
              수취인을 확인하는 중입니다.
            </p>
            <p className="mt-2 text-[13px] text-[#7A8395]">
              입력한 계좌번호 {formatAccountNo(accountNoInput)}
            </p>
          </div>
        ) : verificationState.error ? (
          <div className="rounded-[24px] border border-[#F2D7D7] bg-[#FFF7F7] px-6 py-6">
            <p className="text-[15px] font-semibold text-[#B34A4A]">
              수취인을 확인할 수 없습니다.
            </p>
            <p className="mt-2 text-[13px] leading-6 text-[#8C6060]">
              {verificationState.error}
            </p>
          </div>
        ) : verifiedRecipient?.valid && verifiedRecipient.accountHolderName ? (
          <button
            type="button"
            onClick={() =>
              moveToAmount({
                accountNo: verifiedRecipient.accountNo,
                bankName: verifiedRecipient.bankName,
                name: verifiedRecipient.accountHolderName ?? "",
              })
            }
            className="w-full rounded-[24px] border border-[#D7F0E5] bg-[#F5FCF8] px-6 py-5 text-left shadow-[0_12px_24px_rgba(45,201,142,0.08)]"
          >
            <p className="text-[13px] font-semibold text-secondary">
              조회된 수취인
            </p>
            <p className="mt-3 text-[20px] font-extrabold text-[#1F2435]">
              {verifiedRecipient.accountHolderName}
            </p>
            <p className="mt-2 text-[14px] text-[#627089]">
              {verifiedRecipient.bankName}{" "}
              {formatAccountNo(verifiedRecipient.accountNo)}
            </p>
            <p className="mt-4 text-[13px] font-semibold text-[#4B8E6B]">
              금액 입력 화면으로 이동
            </p>
          </button>
        ) : (
          <div className="rounded-[24px] border border-[#F2D7D7] bg-[#FFF7F7] px-6 py-6">
            <p className="text-[15px] font-semibold text-[#B34A4A]">
              수취인을 찾지 못했습니다.
            </p>
            <p className="mt-2 text-[13px] leading-6 text-[#8C6060]">
              계좌번호를 다시 확인해주세요.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default TransferSelectPage;
