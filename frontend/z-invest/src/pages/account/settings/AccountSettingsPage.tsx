import { Link } from "react-router-dom";
import bankAddressIcon from "@/shared/assets/icons/bank_address.svg";
import accountIcon from "@/shared/assets/icons/account.svg";
import sendIcon from "@/shared/assets/icons/Send.svg";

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
      <article className="rounded-[24px] border border-[#E7E9F0] bg-white px-4 py-3 shadow-[0_8px_18px_rgba(31,35,52,0.04)]">
        <div className="flex items-center gap-3">
          {account.kind === "primary" ? (
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E9EEFF] text-[#6E72F3]">
              <img
                src={accountIcon}
                alt=""
                aria-hidden="true"
                className="h-5 w-5 object-contain"
              />
            </span>
          ) : (
            <img
              src={account.thumbnailUrl}
              alt=""
              className="h-10 w-10 rounded-sm object-cover"
            />
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-[15px] font-normal leading-tight tracking-[-0.03em] text-[#25293A]">
                {account.name}
              </p>
              {account.badge ? (
                <span className="ml-1 inline-flex h-5 items-center justify-center rounded-full bg-[#EEEBFF] px-2.5 text-[11px] font-regular leading-none text-primary">
                  {account.badge}
                </span>
              ) : null}
              {account.emoji ? (
                <span className="text-[14px]">{account.emoji}</span>
              ) : null}
            </div>
            <p className="mt-1 text-[13px] font-normal text-[#71788D]">
              {account.accountNumber}
            </p>
          </div>

          <p className="shrink-0 text-right text-[16px] font-normal tracking-[-0.03em] leading-tight text-[#232638]">
            {formatKRW(account.balanceKRW)}
          </p>
        </div>
      </article>

      <div className="mt-3 flex justify-end gap-2">
        <Link
          to={`/account/manage/${account.id}`}
          className="flex h-7 items-center gap-1 rounded-full bg-[#F3F1FF] px-3 text-xs font-medium text-primary"
        >
          <img
            src={bankAddressIcon}
            alt=""
            aria-hidden="true"
            className="h-3.5 w-3.5 object-contain"
          />
          계좌 관리
        </Link>

        <Link
          to={`/transfer/history/${account.id}`}
          className="flex h-7 items-center gap-1 rounded-full bg-[#F4FAEA] px-3 text-xs font-medium text-secondary"
        >
          <img
            src={sendIcon}
            alt=""
            aria-hidden="true"
            className="h-3.5 w-3.5 object-contain"
          />
          이체 내역
        </Link>
      </div>
    </div>
  );
}

const AccountSettingsPage = () => {
  return (
    <section className="h-[calc(100dvh-56px)] overflow-hidden bg-white">
      <div className="h-full space-y-8 overflow-hidden px-4 pt-6">
        <section className="space-y-3">
          <h2 className="text-[18px] font-medium tracking-[-0.04em] text-[#25293A]">
            내 계좌 설정
          </h2>
          {primaryAccount ? <AccountRow accountId={primaryAccount.id} /> : null}
        </section>

        <section className="space-y-3">
          <h2 className="text-[18px] font-medium tracking-[-0.04em] text-[#25293A]">
            모임 계좌 설정
          </h2>
          <div className="space-y-4">
            {groupAccounts.map((account) => (
              <AccountRow key={account.id} accountId={account.id} />
            ))}
          </div>
        </section>
      </div>
    </section>
  );
};

export default AccountSettingsPage;
