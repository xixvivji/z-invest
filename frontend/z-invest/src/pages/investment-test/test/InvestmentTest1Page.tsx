import { useNavigate } from "react-router-dom";
import { Header } from "@/widgets/header/Header";

type TestOption = {
  id: string;
  title: string;
  description: string;
  tone: "blue" | "red";
  icon: "trend" | "drop";
};

const options: TestOption[] = [
  {
    id: "buy-opportunity",
    title: "오히려 좋아!",
    description: "저가 매수 기회다",
    tone: "blue",
    icon: "trend",
  },
  {
    id: "sell-now",
    title: "불안해서 잠이 안 와요...",
    description: "일단 매도!",
    tone: "red",
    icon: "drop",
  },
];

function TrendIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-7 w-7"
      aria-hidden="true"
    >
      <path d="M4 16 9 11l3 3 7-7" />
      <path d="M14 7h5v5" />
    </svg>
  );
}

function DropIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-7 w-7"
      aria-hidden="true"
    >
      <path d="M12 3.5c2.5 3.5 6 7.2 6 11a6 6 0 1 1-12 0c0-3.8 3.5-7.5 6-11Z" />
      <path d="M9.5 16.5c.4 1 1.3 1.8 2.5 2" />
    </svg>
  );
}

const InvestmentTest1Page = () => {
  const navigate = useNavigate();

  return (
    <>
      <Header
        title={
          <span className="text-[17px] font-semibold tracking-[-0.02em] text-slate-900">
            투자 성향 테스트
          </span>
        }
        borderColor="border-[#ECEFF5]"
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
      />

      <div className="h-[100dvh] bg-[#F6F6F8] font-['Manrope',sans-serif] text-slate-900">
        <div className="relative mx-auto flex h-[100dvh] w-full max-w-[480px] flex-col overflow-hidden bg-white">
          <main className="flex h-full flex-col overflow-hidden px-6 pb-10 pt-[72px]">
            <section className="mb-6">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-[#7D7BEF]">
                  Question 3
                </p>
                <p className="text-[14px] font-medium text-slate-400">3 / 10</p>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#7D7BEF] transition-all duration-500"
                  style={{ width: "30%" }}
                />
              </div>
            </section>

            <section className="flex flex-1 items-center justify-center px-4">
              <div className="mx-auto max-w-[320px] text-center">
                <h1 className="text-[25px] font-normal leading-[1.3] tracking-[-0.04em] text-slate-900">
                  급격한 시장 변동이 있을 때,
                  <br />
                  <span className="text-[#7D7BEF]">당신의 반응은?</span>
                </h1>
              </div>
            </section>

            <section className="flex flex-col gap-4">
              {options.map((option) => {
                const isBlue = option.tone === "blue";

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => navigate("/investment-test/result")}
                    className="group flex min-h-[140px] flex-col items-center justify-center gap-4 rounded-[28px] border-2 border-slate-100 bg-white px-5 py-4 text-center transition-all hover:border-[#7D7BEF]"
                    aria-label={`${option.title} 선택`}
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                        isBlue
                          ? "bg-blue-100 text-blue-600"
                          : "bg-red-100 text-red-500"
                      }`}
                    >
                      {option.icon === "trend" ? <TrendIcon /> : <DropIcon />}
                    </div>

                    <div className="flex min-w-0 flex-col items-center text-center">
                      <span className="text-[18px] font-normal text-slate-900 transition-colors group-hover:text-[#7D7BEF]">
                        {option.title}
                      </span>
                      <span className="mt-1 text-[13px] text-slate-500">
                        {option.description}
                      </span>
                    </div>
                  </button>
                );
              })}
            </section>
          </main>
        </div>
      </div>
    </>
  );
};

export default InvestmentTest1Page;
