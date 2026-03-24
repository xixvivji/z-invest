import { useMemo, useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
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
  const location = useLocation();

  // ✅ localStorage에서 초기값 가져오기
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem("agreements");
    return saved ? JSON.parse(saved) : {};
  });

  // ✅ 상태 변경 시 localStorage 저장
  useEffect(() => {
    localStorage.setItem("agreements", JSON.stringify(checkedMap));
  }, [checkedMap]);

  // ✅ 약관 페이지에서 돌아왔을 때 체크 유지
  useEffect(() => {
    const state = location.state as { agreeId?: string };

    if (state?.agreeId) {
      setTimeout(() => {
        setCheckedMap((prev) => ({
          ...prev,
          [state.agreeId!]: true,
        }));
        // ⭐ state 초기화 (중복 실행 방지)
        navigate(location.pathname, { replace: true, state: null });
      }, 0);
    }
  }, [location.state, navigate, location.pathname]);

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

    const newMap = AGREEMENTS.reduce<Record<string, boolean>>(
      (acc, agreement) => {
        acc[agreement.id] = true;
        return acc;
      },
      {},
    );

    setCheckedMap(newMap);
  };

  const toggleOne = (id: string) => {
    setCheckedMap((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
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
              className={`h-2 rounded-full ${
                index <= 1 ? "bg-secondary" : "bg-[#d4d8e1]"
              }`}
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

        {/* 전체 동의 */}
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

        {/* 개별 약관 */}
        <section className="border-t border-[#e7eaf0] pt-3">
          <ul className="space-y-3">
            {AGREEMENTS.map((agreement) => {
              let termPage = "";
              if (agreement.id === "service") termPage = "/service-term";
              else if (agreement.id === "privacy") termPage = "/privacy-term";
              else if (agreement.id === "finance") termPage = "/finance-term";
              else if (agreement.id === "marketing")
                termPage = "/marketing-term";

              return (
                <li key={agreement.id}>
                  <div className="flex w-full items-center gap-3 px-0.5 py-2">
                    {/* 체크 */}
                    <button onClick={() => toggleOne(agreement.id)}>
                      <CheckCircle checked={!!checkedMap[agreement.id]} />
                    </button>

                    {/* 텍스트 */}
                    <span className="flex-1 text-[15px] font-medium text-[#2b3142]">
                      [{agreement.required ? "필수" : "선택"}] {agreement.label}
                    </span>

                    {/* 상세 이동 */}
                    <button
                      onClick={() =>
                        navigate(termPage, {
                          state: { agreeId: agreement.id },
                        })
                      }
                    >
                      <ArrowRight />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 다음 버튼 */}
        <div className="mt-auto pt-8">
          <button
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
