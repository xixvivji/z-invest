import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";

type AccountItem = {
  id: string;
  name: string;
  accountNumber: string;
  balanceKRW: number;
};

type TransferHistoryItem = {
  id: string;
  dayLabel: "오늘" | "어제";
  title: string;
  time: string;
  amountKRW: number;
  accent: "in" | "out";
  icon: "in" | "out" | "store" | "food" | "bus";
};

const accountItems: AccountItem[] = [
  {
    id: "primary-z",
    name: "Z맘대로",
    accountNumber: "110-1234-5678",
    balanceKRW: 12450000,
  },
  {
    id: "group-trip",
    name: "제주도 푸른밤 여행",
    accountNumber: "110-1234-5678",
    balanceKRW: 12450000,
  },
  {
    id: "group-study",
    name: "애플 주주 모임",
    accountNumber: "110-1234-5678",
    balanceKRW: 12450000,
  },
];

const transferHistoryItems: TransferHistoryItem[] = [
  {
    id: "t1",
    dayLabel: "오늘",
    title: "GS25 편의점",
    time: "14:23",
    amountKRW: -4500,
    accent: "out",
    icon: "store",
  },
  {
    id: "t2",
    dayLabel: "오늘",
    title: "김민지",
    time: "10:15",
    amountKRW: 50000,
    accent: "in",
    icon: "out",
  },
  {
    id: "y1",
    dayLabel: "어제",
    title: "스타벅스 강내점",
    time: "19:40",
    amountKRW: -12000,
    accent: "out",
    icon: "food",
  },
  {
    id: "y2",
    dayLabel: "어제",
    title: "티머니 교통카드",
    time: "08:30",
    amountKRW: -30000,
    accent: "out",
    icon: "bus",
  },
];

function formatAccountKRW(value: number) {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatAmount(value: number) {
  const absValue = Math.abs(value);
  const sign = value >= 0 ? "+" : "-";

  return `${sign}${new Intl.NumberFormat("ko-KR").format(absValue)}원`;
}

function TransferIcon({ type }: { type: TransferHistoryItem["icon"] }) {
  if (type === "in") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 17 17 7" />
        <path d="M9 7h8v8" />
      </svg>
    );
  }

  if (type === "out") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M17 7 7 17" />
        <path d="M15 17H7V9" />
      </svg>
    );
  }

  if (type === "store") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 10h16" />
        <path d="M6 10V7h12v3" />
        <path d="M6 10v7h12v-7" />
        <path d="M9 17v-4h6v4" />
      </svg>
    );
  }

  if (type === "food") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 3v8" />
        <path d="M10 3v8" />
        <path d="M8 3v18" />
        <path d="M16 3c-1.5 2-1.5 5 0 7v11" />
        <path d="M16 10h3" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="6" y="4" width="12" height="16" rx="2" />
      <path d="M9 8h6" />
      <path d="M9 12h6" />
      <path d="M12 16h.01" />
    </svg>
  );
}

const TransferHistoryPage = () => {
  const { accountId = "primary-z" } = useParams();
  const account =
    accountItems.find((item) => item.id === accountId) ?? accountItems[0];

  const todayItems = useMemo(
    () => transferHistoryItems.filter((item) => item.dayLabel === "오늘"),
    [],
  );
  const yesterdayItems = useMemo(
    () => transferHistoryItems.filter((item) => item.dayLabel === "어제"),
    [],
  );

  return (
    <section className="min-h-[calc(100vh-56px)] bg-[#F8F8FA] pb-[calc(96px+env(safe-area-inset-bottom))]">
      <main className="px-4 pb-24">
        <section className="flex flex-col items-center border-b-2 border-primary/80 px-2 py-10 text-center">
          <p className="mb-3 text-[14px] font-medium text-[#8D94A7]">
            {account.accountNumber}
          </p>
          <h2 className="text-[32px] font-extrabold tracking-[-0.04em] text-primary">
            {formatAccountKRW(account.balanceKRW)}
          </h2>
        </section>

        <div className="mb-5 mt-6 flex items-center justify-between">
          <h3 className="text-[19px] font-extrabold text-[#202435]">이체 내역</h3>
          <button
            type="button"
            className="flex items-center gap-1 text-[14px] font-semibold text-[#666D80]"
          >
            전체
            <span className="text-[10px]">▼</span>
          </button>
        </div>

        <section className="mb-6">
          <p className="mb-3 px-1 text-[14px] font-bold text-[#8D94A7]">오늘</p>
          <div className="space-y-5">
            {todayItems.map((item) => (
              <article
                key={item.id}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full ${
                      item.accent === "in"
                        ? "bg-primary/10 text-primary"
                        : "bg-[#ECEEF3] text-[#2F3443]"
                    }`}
                  >
                    <TransferIcon type={item.icon} />
                  </span>
                  <div>
                    <p className="text-[16px] font-extrabold text-[#202435]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[13px] text-[#7F8699]">{item.time}</p>
                  </div>
                </div>
                <p
                  className={`text-[16px] font-extrabold ${
                    item.amountKRW >= 0 ? "text-primary" : "text-[#2B2F3D]"
                  }`}
                >
                  {formatAmount(item.amountKRW)}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <p className="mb-3 px-1 text-[14px] font-bold text-[#8D94A7]">어제</p>
          <div className="space-y-5">
            {yesterdayItems.map((item) => (
              <article
                key={item.id}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ECEEF3] text-[#2F3443]">
                    <TransferIcon type={item.icon} />
                  </span>
                  <div>
                    <p className="text-[16px] font-extrabold text-[#202435]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[13px] text-[#7F8699]">{item.time}</p>
                  </div>
                </div>
                <p
                  className={`text-[16px] font-extrabold ${
                    item.amountKRW >= 0 ? "text-primary" : "text-[#2B2F3D]"
                  }`}
                >
                  {formatAmount(item.amountKRW)}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <div className="fixed bottom-0 left-1/2 w-full max-w-[420px] -translate-x-1/2 bg-gradient-to-t from-[#F8F8FA] via-[#F8F8FA]/92 to-transparent p-4">
        <Link
          to="/transfer/select"
          className="flex h-14 w-full items-center justify-center rounded-[14px] bg-[#A7D77D] text-lg font-bold text-white shadow-lg shadow-[#A7D77D]/20"
        >
          이체하기
        </Link>
      </div>
    </section>
  );
};

export default TransferHistoryPage;
