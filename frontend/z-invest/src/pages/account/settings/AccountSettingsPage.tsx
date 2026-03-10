import { Link } from "react-router-dom";

type AccountItem = {
  id: string;
  kind: "primary" | "group";
  name: string;
  badge?: string;
  emoji?: string;
  accountNumber: string;
  balanceKRW: number;
  thumbnailUrl: string;
};

const accountItems: AccountItem[] = [
  {
    id: "primary-z",
    kind: "primary",
    name: "Z맘대로",
    badge: "주계좌",
    accountNumber: "110-123-456789",
    balanceKRW: 1500000,
    thumbnailUrl: "/images/account/primary.png",
  },
  {
    id: "group-trip",
    kind: "group",
    name: "제주도 푸른밤 여행",
    emoji: "🍊",
    accountNumber: "110-123-456789",
    balanceKRW: 1500000,
    thumbnailUrl:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "group-study",
    kind: "group",
    name: "애플 주주 모임",
    emoji: "🍎",
    accountNumber: "110-123-456789",
    balanceKRW: 1500000,
    thumbnailUrl:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=200&q=80",
  },
];

function formatKRW(value: number) {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
  }).format(value);
}

const primaryAccount = accountItems.find((item) => item.kind === "primary");
const groupAccounts = accountItems.filter((item) => item.kind === "group");

function AccountRow({ accountId }: { accountId: string }) {
  const account = accountItems.find((item) => item.id === accountId);
  if (!account) return null;

  return (
    <div className="space-y-3">
      <article className="rounded-[28px] border border-[#E7E9F0] bg-white px-5 py-5 shadow-[0_8px_18px_rgba(31,35,52,0.04)]">
        <div className="flex items-center gap-3">
          {account.kind === "primary" ? (
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E9EEFF] text-[#6E72F3]">
              <span className="text-[22px]">🏦</span>
            </span>
          ) : (
            <img
              src={account.thumbnailUrl}
              alt=""
              className="h-14 w-14 rounded-sm object-cover"
            />
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-[15px] font-extrabold leading-tight tracking-[-0.03em] text-[#25293A]">
                {account.name}
              </p>
              {account.badge ? (
                <span className="rounded-full bg-[#EEEBFF] px-2.5 py-1 text-[10px] font-bold text-[#7A73E8]">
                  {account.badge}
                </span>
              ) : null}
              {account.emoji ? <span className="text-[14px]">{account.emoji}</span> : null}
            </div>
            <p className="mt-1 text-[13px] font-medium text-[#71788D]">
              {account.accountNumber}
            </p>
          </div>

          <p className="shrink-0 text-right text-[16px] font-extrabold tracking-[-0.03em] leading-tight text-[#232638]">
            {formatKRW(account.balanceKRW)}
          </p>
        </div>
      </article>

      <div className="flex justify-end gap-3 px-1">
        <Link
          to={`/account/manage/${account.id}`}
          className="inline-flex h-8 items-center gap-1 rounded-full bg-[#F3F1FF] px-4 text-[12px] font-bold text-[#7B73EA]"
        >
          <span className="text-[12px]">✎</span>
          계좌 관리
        </Link>
        <Link
          to={`/transfer/history/${account.id}`}
          className="inline-flex h-8 items-center gap-1 rounded-full bg-[#F4FAEA] px-4 text-[12px] font-bold text-[#A9D36C]"
        >
          <span className="text-[12px]">➤</span>
          이체 내역
        </Link>
      </div>
    </div>
  );
}

const AccountSettingsPage = () => {
  return (
    <section className="min-h-screen bg-white pb-12">
      <div className="space-y-11 px-4 pt-12">
        <section className="space-y-4">
          <h2 className="text-[18px] font-extrabold tracking-[-0.04em] text-[#25293A]">
            내 계좌
          </h2>
          {primaryAccount ? <AccountRow accountId={primaryAccount.id} /> : null}
        </section>

        <section className="space-y-4">
          <h2 className="text-[18px] font-extrabold tracking-[-0.04em] text-[#25293A]">
            모임 계좌
          </h2>
          {groupAccounts.map((account) => (
            <AccountRow key={account.id} accountId={account.id} />
          ))}
        </section>
      </div>
    </section>
  );
};

export default AccountSettingsPage;
