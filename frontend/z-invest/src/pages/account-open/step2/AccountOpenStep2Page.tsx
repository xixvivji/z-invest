import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { AccountOpenHeroCard } from "@/widgets/account-open";

type Agreement = {
  id: string;
  label: string;
  required: boolean;
};

const AGREEMENTS: Agreement[] = [
  { id: "service", label: "서비스 이용약관", required: true },
  { id: "privacy", label: "개인정보 수집 및 이용 동의", required: true },
  { id: "finance", label: "금융거래정보 제공 동의", required: true },
  { id: "marketing", label: "마케팅 정보 수신 동의", required: false },
];

function CheckCircle({ checked }: { checked: boolean }) {
  return (
    <span
      className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition-colors ${
        checked
          ? "border-secondary-2 bg-secondary-2 text-white"
          : "border-[#c8cfdd] text-transparent"
      }`}
    >
      ✓
    </span>
  );
}

function ArrowRight() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#9aa3b6]" fill="none">
      <path
        d="M9 6L15 12L9 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const AccountOpenStep2Page = () => {
  const navigate = useNavigate();
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});

  const isAllChecked = useMemo(
    () => AGREEMENTS.every((agreement) => checkedMap[agreement.id]),
    [checkedMap],
  );

  const isRequiredChecked = useMemo(
    () =>
      AGREEMENTS.filter((agreement) => agreement.required).every(
        (agreement) => checkedMap[agreement.id],
      ),
    [checkedMap],
  );

  const toggleAll = () => {
    if (isAllChecked) {
      setCheckedMap({});
      return;
    }

    setCheckedMap(
      AGREEMENTS.reduce<Record<string, boolean>>((acc, agreement) => {
        acc[agreement.id] = true;
        return acc;
      }, {}),
    );
  };

  const toggleOne = (id: string) => {
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="h-[100dvh] overflow-hidden bg-white">
      <Header
        title="계좌 개설"
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
      />

      <main className="mx-auto flex h-[100dvh] w-full max-w-[360px] flex-col box-border overflow-hidden px-4 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] pt-20">
        <div className="mb-6 grid grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <span
              key={index}
              className={`h-2 rounded-full ${index <= 1 ? "bg-secondary" : "bg-[#d4d8e1]"}`}
            />
          ))}
        </div>

        <AccountOpenHeroCard
          title={
            <>
              약관에
              <br />
              동의해주세요.
            </>
          }
        />

        <section className="mb-4 border-t border-[#e7eaf0] pt-3">
          <button
            type="button"
            onClick={toggleAll}
            className="flex w-full items-center gap-3 rounded-[22px] border border-[#d9dee8] bg-gray-50 px-5 py-5 text-left"
          >
            <CheckCircle checked={isAllChecked} />
            <span className="text-[15px] font-bold text-[#1f2335]">
              전체 동의하기
            </span>
          </button>
        </section>

        <section className="border-t border-[#e7eaf0] pt-3">
          <ul className="space-y-3">
            {AGREEMENTS.map((agreement) => (
              <li key={agreement.id}>
                <button
                  type="button"
                  onClick={() => toggleOne(agreement.id)}
                  className="flex w-full items-center gap-3 px-0.5 py-2 text-left"
                >
                  <CheckCircle checked={!!checkedMap[agreement.id]} />
                  <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-[#2b3142]">
                    [{agreement.required ? "필수" : "선택"}] {agreement.label}
                  </span>
                  <ArrowRight />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-auto pt-8">
          <button
            type="button"
            disabled={!isRequiredChecked}
            onClick={() => navigate("/account-open/step3")}
            className="h-[58px] w-full rounded-full bg-secondary text-[18px] font-bold text-white shadow-[0_10px_16px_rgba(130,154,233,0.28)] disabled:bg-secondary/40"
          >
            다음
          </button>
        </div>
      </main>
    </div>
  );
};

export default AccountOpenStep2Page;
