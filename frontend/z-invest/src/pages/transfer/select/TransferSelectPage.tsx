import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

type TransferRecipient = {
  id: string;
  name: string;
  bank: string;
  accountNumber: string;
  avatarUrl: string;
};

const transferRecipients: TransferRecipient[] = [
  {
    id: "r1",
    name: "김토스",
    bank: "신한은행",
    accountNumber: "110-423-889901",
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "r2",
    name: "이뱅크",
    bank: "카카오뱅크",
    accountNumber: "333-110-776655",
    avatarUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "r3",
    name: "박페이",
    bank: "토스뱅크",
    accountNumber: "100-998-445566",
    avatarUrl:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "r4",
    name: "엄마",
    bank: "국민은행",
    accountNumber: "554-201-889900",
    avatarUrl:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
  },
];

const TransferSelectPage = () => {
  const navigate = useNavigate();
  const { accountId = "primary-z" } = useParams();
  const [keyword, setKeyword] = useState("");

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return transferRecipients;
    return transferRecipients.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.accountNumber.includes(q) ||
        item.bank.toLowerCase().includes(q),
    );
  }, [keyword]);

  const moveToAmount = (recipientId: string) => {
    navigate(`/transfer/amount?account=${accountId}&recipient=${recipientId}`);
  };

  return (
    <section className="flex min-h-[calc(100vh-56px)] flex-col bg-white">
      <div className="px-8 pb-4 pt-7">
        <h2 className="text-[22px] font-semibold tracking-[-0.04em] text-[#202435]">
          누구에게 보낼까요?
        </h2>
      </div>

      <div className="px-5 py-2">
        <div className="group flex h-14 items-center rounded-[24px] border border-[#E5E8F0] bg-white px-1 transition-all focus-within:border-primary">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="계좌번호 또는 이름 입력"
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

      <div className="px-8 pb-2 pt-8">
        <h3 className="text-[16px] font-semibold text-[#202435]">최근 이체</h3>
      </div>

      <div className="no-scrollbar flex gap-5 overflow-x-auto px-5 py-3">
        {transferRecipients.slice(0, 3).map((person) => (
          <button
            key={person.id}
            type="button"
            onClick={() => moveToAmount(person.id)}
            className="flex min-w-[56px] flex-col items-center gap-2"
          >
            <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-[#EFE4CF] bg-[#F4E7D2]">
              <img
                src={person.avatarUrl}
                alt={person.name}
                className="h-full w-full object-cover"
              />
            </div>
            <p className="text-[13px] font-medium text-[#555C6E]">
              {person.name}
            </p>
          </button>
        ))}
      </div>

      {keyword ? (
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="space-y-3 pb-8">
            {filtered.map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => moveToAmount(person.id)}
                className="flex w-full items-center gap-3 rounded-[20px] border border-slate-100 bg-slate-50 p-3 text-left"
              >
                <img
                  src={person.avatarUrl}
                  alt={person.name}
                  className="h-12 w-12 rounded-full object-cover"
                />
                <div className="flex-1">
                  <p className="font-bold text-slate-900">{person.name}</p>
                  <p className="text-sm text-slate-500">
                    {person.bank} {person.accountNumber}
                  </p>
                </div>
                <span className="text-[20px] text-slate-400">›</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1" />
      )}
    </section>
  );
};

export default TransferSelectPage;
