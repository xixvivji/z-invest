import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

type AccountItem = {
  id: string;
  name: string;
  accountNumber: string;
};

const accountItems: AccountItem[] = [
  {
    id: "primary-z",
    name: "Z맘대로",
    accountNumber: "110-123-456789",
  },
  {
    id: "group-trip",
    name: "제주도 푸른밤 여행",
    accountNumber: "110-123-456789",
  },
  {
    id: "group-study",
    name: "애플 주주 모임",
    accountNumber: "110-123-456789",
  },
];

function maskAccountNumber(accountNumber: string) {
  const parts = accountNumber.split("-");
  if (parts.length !== 3) return accountNumber;

  return `${parts[0]}-${parts[1]}-***${parts[2].slice(-3)}`;
}

const ChangeAccountNicknamePage = () => {
  const navigate = useNavigate();
  const { accountId = "primary-z" } = useParams();

  const account = useMemo(
    () => accountItems.find((item) => item.id === accountId) ?? accountItems[0],
    [accountId],
  );
  const [nickname, setNickname] = useState(account.name);

  return (
    <section className="h-[calc(100dvh-56px)] overflow-hidden bg-white px-4 pb-8 pt-3 text-slate-900">
      <div className="mx-auto flex h-full max-w-[480px] flex-col overflow-hidden py-5">
        <main className="flex flex-1 flex-col gap-8">
          <section>
            <div className="flex items-center justify-between gap-4 rounded-[34px] border border-primary/5 bg-white p-6 shadow-[0_4px_20px_rgba(125,123,239,0.08)]">
              <div className="flex flex-1 flex-col gap-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  현재 정보
                </p>
                <p className="text-[22px] font-extrabold text-slate-900">
                  {account.name}
                </p>
                <p className="text-sm font-medium text-slate-500">
                  {maskAccountNumber(account.accountNumber)}
                </p>
              </div>
              <div
                className="aspect-square w-20 rounded-full bg-gradient-to-br from-primary to-primary/40 bg-cover bg-center"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80')",
                }}
              />
            </div>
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
                  maxLength={10}
                  onChange={(event) => setNickname(event.target.value)}
                  className="box-border h-14 w-full rounded-[28px] border border-slate-200 bg-slate-50 px-5 pr-14 text-base font-medium text-slate-900 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-inset focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setNickname("")}
                  className="absolute right-4 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-slate-300/90 text-slate-50 hover:bg-slate-400"
                  aria-label="입력 지우기"
                >
                  <span className="text-[12px] leading-none">✕</span>
                </button>
              </div>
              <p className="ml-3 text-xs text-slate-400">
                최대 10자 이내로 입력해주세요.
              </p>
            </label>
          </section>
        </main>

        <footer className="bg-white pt-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="h-14 w-full rounded-[24px] bg-primary font-bold text-white shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
          >
            저장하기
          </button>
          <div className="h-3" />
        </footer>
      </div>
    </section>
  );
};

export default ChangeAccountNicknamePage;
