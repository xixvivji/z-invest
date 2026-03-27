import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { formatKRW } from "@/pages/group-account/shared/groupAccountUtils";
import { createGroupInvestVote } from "@/shared/api/group_account";
import { getMyProfile } from "@/shared/api/profile";
import type { StockSearchResult } from "@/shared/api/stock";
import { Button } from "@/shared/ui/button/Button";
import { Textarea } from "@/shared/ui/textarea";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import StockSearchModal from "@/widgets/stock-search/StockSearchModal";

const quickAmounts = [100000, 500000, 1000000] as const;
const quickOrderTypes = [
  { value: "MARKET", label: "시장가" },
  { value: "LIMIT", label: "지정가" },
] as const;

function parseGroupId(value: string | null) {
  if (!value) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function sanitizeNumber(value: string) {
  return value.replace(/[^0-9]/g, "");
}

const GroupAccountVotePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [userKey, setUserKey] = useState<string | null>(null);
  const [stockCode, setStockCode] = useState("");
  const [stockName, setStockName] = useState("");
  const [proposalTitle, setProposalTitle] = useState("");
  const [amount, setAmount] = useState("0");
  const [orderType, setOrderType] = useState<"MARKET" | "LIMIT">("MARKET");
  const [limitPrice, setLimitPrice] = useState("");
  const [reason, setReason] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const groupId = parseGroupId(searchParams.get("groupId"));
  const numericAmount = Number(amount || "0");
  const numericLimitPrice = Number(limitPrice || "0");
  const requiresLimitPrice = orderType === "LIMIT";
  const isSubmitDisabled =
    !groupId ||
    !userKey ||
    !stockName.trim() ||
    !stockCode.trim() ||
    !proposalTitle.trim() ||
    numericAmount <= 0 ||
    (requiresLimitPrice && numericLimitPrice <= 0) ||
    !reason.trim() ||
    isSubmitting;

  const submitHelperText = useMemo(() => {
    if (requiresLimitPrice && numericLimitPrice > 0) {
      return `지정가 ${formatKRW(numericLimitPrice)}원 이하일 때 최대 ${formatKRW(numericAmount)}원까지 매수합니다.`;
    }
    return `현재 제안 예산은 ${formatKRW(numericAmount)}원입니다.`;
  }, [requiresLimitPrice, numericAmount, numericLimitPrice]);

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const profileResponse = await getMyProfile();
        if (isMounted) {
          setUserKey(profileResponse.data.userKey ?? null);
        }
      } catch (error) {
        console.error(error);
      }
    };

    void loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleQuickAmountClick = (value: number) => {
    setAmount((prev) => String(Number(prev || "0") + value));
    setErrorMessage("");
  };

  const handleSubmit = async () => {
    if (!groupId) {
      setErrorMessage("모임 정보를 찾을 수 없습니다.");
      return;
    }

    if (!userKey) {
      setErrorMessage("사용자 정보를 불러오지 못했습니다.");
      return;
    }

    if (isSubmitDisabled) {
      setErrorMessage("필수 입력값을 모두 확인해 주세요.");
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage("");

      const response = await createGroupInvestVote(groupId, {
        userKey,
        title: proposalTitle.trim(),
        stockCode,
        stockName,
        amount: numericAmount,
        orderType,
        limitPrice: requiresLimitPrice ? numericLimitPrice : null,
        reason: reason.trim(),
      });

      navigate(
        `/group-account/vote-progress?voteId=${response.voteId}&groupId=${groupId}`,
      );
    } catch (error: unknown) {
      console.error(error);
      const axiosError = error as { response?: { data?: { code?: string } } };
      if (axiosError.response?.data?.code === "COMMON-409") {
        setErrorMessage("모임계좌 예수금을 충전해주세요.");
      } else {
        setErrorMessage("투자 제안을 생성하지 못했습니다.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header
        title="투자 제안"
        backgroundClass={
          isScrolled
            ? "bg-white/75 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
            : "bg-white"
        }
        borderColor={isScrolled ? "border-gray-200/70" : "border-gray-100"}
      />

      <main className="px-4 pb-6 pt-[84px]">
        <section>
          <h1 className="text-[20px] font-semibold tracking-[-0.04em] text-[#20253A]">
            모임 투자 제안을 작성해 주세요
          </h1>
          <p className="mt-2 text-[14px] font-medium leading-6 text-[#8B90A0]">
            종목, 예산, 주문 방식을 정하고 멤버들의 투표를 받아보세요.
          </p>
        </section>

        {!groupId ? (
          <section className="mt-6 rounded-[22px] border border-[#F2D4D4] bg-[#FFF7F7] px-4 py-4 text-[13px] font-medium text-[#C15D5D]">
            유효한 모임 정보를 찾을 수 없습니다.
          </section>
        ) : null}

        <section className="mt-8 space-y-5">
          <div>
            <label className="mb-3 block text-[14px] font-bold text-[#3A4053]">
              종목 선택
            </label>
            <div className="relative">
              <input
                type="text"
                value={stockName}
                readOnly
                onClick={() => setIsSearchModalOpen(true)}
                placeholder="종목을 검색해 선택해 주세요"
                className="h-[52px] w-full cursor-pointer rounded-[22px] border border-[#E6E8EF] bg-gray-50 px-5 pr-16 text-[15px] font-semibold text-[#3A4053] outline-none placeholder:text-[#B1B6C6] focus:border-[#8F88F1]"
              />
              <div
                className="pointer-events-none absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#D8D8DB] text-white"
                aria-hidden="true"
              >
                <span
                  className="h-[18px] w-[18px] bg-current"
                  style={getIconStyle("/icons/header/search.svg")}
                />
              </div>
            </div>
            {stockCode ? (
              <p className="mt-2 text-[12px] font-medium text-[#8B90A0]">
                종목코드 {stockCode}
              </p>
            ) : null}
          </div>

          <div>
            <label className="mb-3 block text-[14px] font-bold text-[#3A4053]">
              제안 제목
            </label>
            <input
              type="text"
              value={proposalTitle}
              onChange={(event) => {
                setProposalTitle(event.target.value);
                setErrorMessage("");
              }}
              placeholder="예: 삼성전자 추가 매수"
              className="h-[52px] w-full rounded-[22px] border border-[#E6E8EF] bg-gray-50 px-5 text-[15px] font-semibold text-[#3A4053] outline-none placeholder:text-[#B1B6C6] focus:border-[#8F88F1]"
            />
          </div>

          <div>
            <label className="mb-3 block text-[14px] font-bold text-[#3A4053]">
              투자 예산
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={amount}
                onFocus={() => {
                  if (amount === "0") setAmount("");
                }}
                onBlur={() => {
                  if (!amount.trim()) setAmount("0");
                }}
                onChange={(event) => {
                  const nextValue = sanitizeNumber(event.target.value);
                  setAmount(nextValue);
                  setErrorMessage("");
                }}
                className="h-[52px] w-full rounded-[22px] border border-[#E6E8EF] bg-gray-50 px-5 pr-16 text-[15px] font-semibold text-[#3A4053] outline-none placeholder:text-[#B1B6C6] focus:border-[#8F88F1]"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[14px] font-bold text-[#8B90A0]">
                원
              </span>
            </div>

            <p className="mt-2 text-[12px] font-medium text-[#8B90A0]">
              입력 예산 {formatKRW(numericAmount)}원
            </p>

            <div className="mt-3 flex items-center gap-2">
              {quickAmounts.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleQuickAmountClick(value)}
                  className="rounded-full bg-primary px-3 py-1.5 text-[12px] font-bold text-white transition-opacity active:opacity-80"
                >
                  +{formatKRW(value)}원
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-3 block text-[14px] font-bold text-[#3A4053]">
              주문 방식
            </label>
            <div className="grid grid-cols-2 gap-3">
              {quickOrderTypes.map((option) => {
                const selected = orderType === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setOrderType(option.value);
                      if (option.value === "MARKET") {
                        setLimitPrice("");
                      }
                      setErrorMessage("");
                    }}
                    className={`rounded-[20px] border px-4 py-4 text-left transition ${
                      selected
                        ? "border-primary bg-[#F5F3FF] text-primary"
                        : "border-[#E6E8EF] bg-gray-50 text-[#4A5165]"
                    }`}
                  >
                    <div className="text-[15px] font-semibold">{option.label}</div>
                    <div className="mt-1 text-[12px] font-medium text-inherit/80">
                      {option.value === "MARKET"
                        ? "현재가 기준으로 바로 체결 시도"
                        : "원하는 가격 이하일 때만 체결"}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {requiresLimitPrice ? (
            <div>
              <label className="mb-3 block text-[14px] font-bold text-[#3A4053]">
                지정가
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  value={limitPrice}
                  onChange={(event) => {
                    setLimitPrice(sanitizeNumber(event.target.value));
                    setErrorMessage("");
                  }}
                  placeholder="체결을 원하는 최대 매수 가격"
                  className="h-[52px] w-full rounded-[22px] border border-[#E6E8EF] bg-gray-50 px-5 pr-16 text-[15px] font-semibold text-[#3A4053] outline-none placeholder:text-[#B1B6C6] focus:border-[#8F88F1]"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[14px] font-bold text-[#8B90A0]">
                  원
                </span>
              </div>
            </div>
          ) : null}

          <div>
            <label className="mb-3 block text-[14px] font-bold text-[#3A4053]">
              제안 사유
            </label>
            <Textarea
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setErrorMessage("");
              }}
              placeholder="왜 이 종목을 지금 매수해야 하는지 적어 주세요"
              className="min-h-[124px] rounded-[28px] border-[#E6E8EF] bg-gray-50 px-5 py-4 text-[15px] font-semibold text-[#3A4053] placeholder:text-[#B1B6C6] focus:border-[#8F88F1]"
            />
          </div>
        </section>

        <div className="mt-4 rounded-[20px] border border-[#EEF0F4] bg-[#FAFBFF] px-4 py-3 text-[13px] font-medium text-[#6A7083]">
          {submitHelperText}
        </div>

        {errorMessage ? (
          <p className="mt-4 text-[13px] font-semibold text-[#D15D5D]">
            {errorMessage}
          </p>
        ) : null}

        <div className="mt-8">
          <Button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={isSubmitDisabled}
            className="h-[54px] w-full rounded-[28px] bg-primary text-[17px] text-white shadow-[0_14px_30px_rgba(111,106,216,0.28)] disabled:bg-[#6F6AD8]/70 disabled:text-white/80 disabled:shadow-[0_14px_30px_rgba(111,106,216,0.18)]"
          >
            {isSubmitting ? "제안 생성 중..." : "투자 제안 올리기"}
          </Button>
        </div>
      </main>

      <StockSearchModal
        open={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onSelectStock={(stock) => {
          const selectedStock =
            typeof stock === "string" ? null : (stock as StockSearchResult);

          setStockCode(selectedStock?.code ?? "");
          setStockName(
            selectedStock?.name ?? (typeof stock === "string" ? stock : ""),
          );
          setErrorMessage("");
          setIsSearchModalOpen(false);
        }}
      />
    </div>
  );
};

export default GroupAccountVotePage;
