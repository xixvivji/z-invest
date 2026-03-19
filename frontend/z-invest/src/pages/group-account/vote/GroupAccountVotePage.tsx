import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/shared/ui/button/Button";
import { Textarea } from "@/shared/ui/textarea";
import StockSearchModal from "@/widgets/stock-search/StockSearchModal";
import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";
import type { StockSearchResult } from "@/shared/api/stock";

const quickAmounts = ["100000", "500000", "1000000"] as const;

const quickAmountLabel: Record<(typeof quickAmounts)[number], string> = {
  "100000": "+10만",
  "500000": "+50만",
  "1000000": "전액",
};

const GroupAccountVotePage = () => {
  const navigate = useNavigate();
  const [stockName, setStockName] = useState("");
  const [proposalTitle, setProposalTitle] = useState("");
  const [amount, setAmount] = useState("0");
  const [reason, setReason] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const isSubmitDisabled =
    !stockName.trim() ||
    !proposalTitle.trim() ||
    Number(amount || "0") <= 0 ||
    !reason.trim();

  const handleQuickAmountClick = (value: (typeof quickAmounts)[number]) => {
    setAmount((prev) => String(Number(prev || "0") + Number(value)));
    setErrorMessage("");
  };

  const handleSubmit = () => {
    if (isSubmitDisabled) {
      setErrorMessage("모든 항목을 입력해 주세요.");
      return;
    }

    setErrorMessage("");
    navigate("/group-account/vote-progress");
  };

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
            어디에 투자할까요?
          </h1>
          <p className="mt-2 text-[14px] font-semibold leading-6 text-[#8B90A0]">
            모임 멤버들의 동의를 얻어 투자를 시작해보세요.
          </p>
        </section>

        <section className="mt-8 space-y-5">
          <div>
            <label className="mb-3 block text-[14px] font-bold text-[#3A4053]">
              자산 선택
            </label>
            <div className="relative">
              <input
                type="text"
                value={stockName}
                readOnly
                onClick={() => setIsSearchModalOpen(true)}
                placeholder="종목을 선택해주세요"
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
          </div>

          <div>
            <label className="mb-3 block text-[14px] font-bold text-[#3A4053]">
              투표 제목
            </label>
            <input
              type="text"
              value={proposalTitle}
              onChange={(event) => {
                setProposalTitle(event.target.value);
                setErrorMessage("");
              }}
              placeholder="투표 제목을 입력해 주세요."
              className="h-[52px] w-full rounded-[22px] border border-[#E6E8EF] bg-gray-50 px-5 text-[15px] font-semibold text-[#3A4053] outline-none placeholder:text-[#B1B6C6] focus:border-[#8F88F1]"
            />
          </div>

          <div>
            <label className="mb-3 block text-[14px] font-bold text-[#3A4053]">
              제안 금액
            </label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={amount}
                onChange={(event) => {
                  const nextValue = event.target.value.replace(/[^0-9]/g, "");
                  setAmount(nextValue || "0");
                  setErrorMessage("");
                }}
                className="h-[52px] w-full rounded-[22px] border border-[#E6E8EF] bg-gray-50 px-5 pr-16 text-[15px] font-semibold text-[#3A4053] outline-none placeholder:text-[#B1B6C6] focus:border-[#8F88F1]"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[14px] font-bold leading-none text-[#8B90A0]">
                원
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2">
              {quickAmounts.map((value) => {
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => handleQuickAmountClick(value)}
                    className="rounded-full bg-primary px-3 py-1.5 text-[12px] font-bold text-white transition-opacity active:opacity-80"
                  >
                    {quickAmountLabel[value]}
                  </button>
                );
              })}
            </div>
          </div>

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
              placeholder={"이 종목을 추천하는 이유를 짧게 적어주세요\n(선택)"}
              className="min-h-[124px] rounded-[28px] border-[#E6E8EF] bg-gray-50 px-5 py-4 text-[15px] font-semibold text-[#3A4053] placeholder:text-[#B1B6C6] focus:border-[#8F88F1]"
            />
          </div>
        </section>

        {errorMessage ? (
          <p className="mt-4 text-[13px] font-semibold text-[#D15D5D]">
            {errorMessage}
          </p>
        ) : null}

        <div className="mt-8">
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitDisabled}
            className="h-[54px] w-full rounded-[28px] bg-primary text-[17px] text-white shadow-[0_14px_30px_rgba(111,106,216,0.28)] disabled:bg-[#6F6AD8]/70 disabled:text-white/80 disabled:shadow-[0_14px_30px_rgba(111,106,216,0.18)]"
          >
            제안 등록하기
          </Button>
        </div>
      </main>

      <StockSearchModal
        open={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onSelectStock={(stock) => {
          const stockName =
            typeof stock === "string" ? stock : (stock as StockSearchResult).name;
          setStockName(stockName);
          setErrorMessage("");
          setIsSearchModalOpen(false);
        }}
      />
    </div>
  );
};

export default GroupAccountVotePage;
