import { useState } from "react";
import { useNavigate } from "react-router-dom";

function formatNumberInput(value: string) {
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return "";
  return new Intl.NumberFormat("ko-KR").format(Number(digits));
}

const ChangeTransferLimitPage = () => {
  const navigate = useNavigate();
  const [perTransfer, setPerTransfer] = useState("");
  const [dailyLimit, setDailyLimit] = useState("");

  return (
    <section className="min-h-[calc(100vh-56px)] bg-white text-slate-900">
      <div className="mx-auto flex min-h-[calc(100vh-56px)] max-w-md flex-col bg-white">
        <main className="flex-1 overflow-y-auto px-5 py-6">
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
                  <p className="text-lg font-bold text-slate-900">
                    1회 1,000만 원
                  </p>
                  <p className="text-lg font-bold text-slate-900">
                    1일 5,000만 원
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    현재 설정된 이체 한도입니다.
                  </p>
                </div>
              </div>
            </div>
          </section>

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
                <div className="group relative">
                  <input
                    id="per-transfer"
                    type="text"
                    value={perTransfer}
                    onChange={(event) =>
                      setPerTransfer(formatNumberInput(event.target.value))
                    }
                    placeholder="변경할 금액을 입력하세요"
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
                <div className="group relative">
                  <input
                    id="daily-limit"
                    type="text"
                    value={dailyLimit}
                    onChange={(event) =>
                      setDailyLimit(formatNumberInput(event.target.value))
                    }
                    placeholder="변경할 금액을 입력하세요"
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
                  <span className="mt-0.5 text-[14px] text-primary">✓</span>
                  <span>
                    보안 매체에 따라 최대 1회 1억 원, 1일 5억 원까지 설정
                    가능합니다.
                  </span>
                </li>
                <li className="flex items-start gap-2 text-xs text-slate-500">
                  <span className="mt-0.5 text-[14px] text-primary">✓</span>
                  <span>
                    한도를 늘리시려면 추가 본인 인증이 필요할 수 있습니다.
                  </span>
                </li>
              </ul>
            </div>
          </section>
        </main>

        <footer className="border-t border-slate-100 bg-white p-5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="h-14 w-full rounded-[28px] bg-primary text-lg font-bold text-white shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
          >
            변경 완료
          </button>
        </footer>
      </div>
    </section>
  );
};

export default ChangeTransferLimitPage;
