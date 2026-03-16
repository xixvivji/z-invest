import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import changeLimitIcon from "@/shared/assets/icons/change_limit.svg";
import deleteAddressIcon from "@/shared/assets/icons/delete_address.svg";
import passwordIcon from "@/shared/assets/icons/password.svg";

type AccountItem = {
  id: string;
  kind: "primary" | "group";
  name: string;
  badge?: string;
  emoji?: string;
  accountNumber: string;
  balanceKRW: number;
};

const accountItems: AccountItem[] = [
  {
    id: "primary-z",
    kind: "primary",
    name: "Z맘대로",
    badge: "주계좌",
    accountNumber: "110-123-456789",
    balanceKRW: 1500000,
  },
  {
    id: "group-trip",
    kind: "group",
    name: "제주도 푸른밤 여행",
    emoji: "🍊",
    accountNumber: "110-123-456789",
    balanceKRW: 1500000,
  },
  {
    id: "group-study",
    kind: "group",
    name: "애플 주주 모임",
    emoji: "🍎",
    accountNumber: "110-123-456789",
    balanceKRW: 1500000,
  },
];

const menuRows = [
  {
    id: "password",
    icon: "password" as const,
    label: "계좌 비밀번호 변경",
    to: "/account/settings/password",
  },
  {
    id: "nickname",
    icon: "nickname" as const,
    label: "계좌 별명 수정",
    to: "/account/settings/nickname",
  },
  {
    id: "limit",
    icon: "limit" as const,
    label: "이체 한도 변경",
    to: "/account/settings/limit",
  },
] as const;

function formatKRW(value: number) {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
  }).format(value);
}

function maskAccountNumber(accountNumber: string) {
  const parts = accountNumber.split("-");
  if (parts.length !== 3) return accountNumber;

  return `${parts[0]}-${parts[1]}-***${parts[2].slice(-3)}`;
}

function MenuIcon({
  type,
}: {
  type: (typeof menuRows)[number]["icon"] | "delete";
}) {
  if (type === "password") {
    return (
      <img
        src={passwordIcon}
        alt=""
        aria-hidden="true"
        className="h-6 w-6 object-contain"
      />
    );
  }

  if (type === "nickname") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 21l3.8-1 10-10a2.2 2.2 0 0 0-3.1-3.1l-10 10L3 21z" />
        <path d="M13 6l4 4" />
      </svg>
    );
  }

  if (type === "limit") {
    return (
      <img
        src={changeLimitIcon}
        alt=""
        aria-hidden="true"
        className="h-6 w-6 object-contain"
      />
    );
  }

  return (
    <img
      src={deleteAddressIcon}
      alt=""
      aria-hidden="true"
      className="h-6 w-6 object-contain"
    />
  );
}

const AccountManagementPage = () => {
  const { accountId = "primary-z" } = useParams();

  const account = useMemo(
    () => accountItems.find((item) => item.id === accountId) ?? accountItems[0],
    [accountId],
  );

  return (
    <section className="h-[calc(100dvh-56px)] overflow-hidden bg-white px-5 pb-10 pt-8">
      <section className="rounded-[20px] border border-[#E5E7EF] bg-gray-100 px-6 py-5 shadow-[0_8px_18px_rgba(31,35,52,0.03)]">
        <div className="flex items-center gap-2">
          <p className="text-[22px] font-semibold leading-tight tracking-[-0.04em] text-[#232638]">
            {account.name}
          </p>
          {account.badge ? (
            <span className="rounded-full bg-[#EEEBFF] px-3 py-1 text-[11px] font-normal text-primary">
              {account.badge}
            </span>
          ) : null}
          {account.emoji ? (
            <span className="text-[16px]">{account.emoji}</span>
          ) : null}
        </div>
        <p className="mt-2 text-[15px] font-normal text-[#7B8296]">
          {maskAccountNumber(account.accountNumber)}
        </p>
        <p className="mt-5 text-[27px] font-bold leading-none tracking-[-0.04em] text-[#111319]">
          {formatKRW(account.balanceKRW)}
        </p>
      </section>

      <section className="mt-12 space-y-8">
        {menuRows.map((item) => (
          <Link
            key={item.id}
            to={item.to}
            className="flex w-full items-center gap-4 text-left"
          >
            <span className="flex h-4 w-4 items-center justify-center text-[#6F7484]">
              <MenuIcon type={item.icon} />
            </span>
            <span className="flex-1 text-[17px] font-normal text-[#25293A]">
              {item.label}
            </span>
            <span className="text-[20px] text-[#B0B6C7]">›</span>
          </Link>
        ))}
      </section>

      <div className="mt-10 border-t border-[#E8EAF0] pt-10">
        <button
          type="button"
          className="inline-flex items-center gap-3 text-[17px] font-normal text-red"
        >
          <span className="flex h-5 w-5 items-center justify-center text-red">
            <MenuIcon type="delete" />
          </span>
          계좌 삭제 하기
        </button>
      </div>
    </section>
  );
};

export default AccountManagementPage;
