import { isAxiosError } from "axios";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import changeLimitIcon from "@/shared/assets/icons/change_limit.svg";
import deleteAddressIcon from "@/shared/assets/icons/delete_address.svg";
import passwordIcon from "@/shared/assets/icons/password.svg";
import { closeDemandDepositAccount } from "@/shared/api/account-open";
import { getMyProfile, type ProfileResponse } from "@/shared/api/profile";
import type { ApiResponse } from "@/shared/type/api";

const PRIMARY_ACCOUNT_ID = "primary-account";
const INVESTMENT_ACCOUNT_ID = "investment-account";

type AccountManagementAccountId =
  | typeof PRIMARY_ACCOUNT_ID
  | typeof INVESTMENT_ACCOUNT_ID;

type AccountManagementCardKind = "primary" | "investment";

type AccountManagementViewModel = {
  id: AccountManagementAccountId;
  kind: AccountManagementCardKind;
  name: string;
  badge: string;
  rawAccountNumber: string;
  accountNumber: string;
  supportText: string;
  valueLabel: string;
  valueText: string;
};

type LoadableState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

const initialProfileState: LoadableState<ProfileResponse> = {
  data: null,
  loading: true,
  error: null,
};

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

const investmentStatusLabelMap: Record<string, string> = {
  ACTIVE: "운용 중",
  INACTIVE: "준비 중",
  SUSPENDED: "운용 중지",
  CLOSED: "해지됨",
};

const formatKRW = (value: number) =>
  new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
  }).format(value);

const formatAccountNumber = (accountNumber: string) => {
  const digitsOnly = accountNumber.replace(/\D/g, "");

  if (digitsOnly.length !== 16) {
    return accountNumber;
  }

  return `${digitsOnly.slice(0, 3)}-${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6, 13)}-${digitsOnly.slice(13, 16)}`;
};

const maskAccountNumber = (accountNumber: string) => {
  const parts = accountNumber.split("-").filter(Boolean);

  if (parts.length >= 3) {
    return parts
      .map((part, index) =>
        index === parts.length - 2 ? "*".repeat(Math.min(part.length, 3)) : part,
      )
      .join("-");
  }

  const digitsOnly = accountNumber.replace(/\D/g, "");

  if (digitsOnly.length < 7) {
    return accountNumber;
  }

  return `${digitsOnly.slice(0, 3)}-${digitsOnly.slice(3, 6)}-***-${digitsOnly.slice(-3)}`;
};

const formatInvestmentStatus = (status: string | null | undefined) => {
  const normalizedStatus = status?.trim().toUpperCase();

  if (!normalizedStatus) {
    return "상태 확인";
  }

  return investmentStatusLabelMap[normalizedStatus] ?? normalizedStatus;
};

const getErrorMessage = (error: unknown) => {
  if (isAxiosError<ApiResponse<unknown>>(error)) {
    return error.response?.data?.message ?? "잠시 후 다시 시도해 주세요.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "잠시 후 다시 시도해 주세요.";
};

const isAccountManagementAccountId = (
  value: string | undefined,
): value is AccountManagementAccountId =>
  value === PRIMARY_ACCOUNT_ID || value === INVESTMENT_ACCOUNT_ID;

const buildAccountItems = (
  profile: ProfileResponse | null,
): AccountManagementViewModel[] => {
  if (!profile) {
    return [];
  }

  const items: AccountManagementViewModel[] = [];

  if (profile.primaryAccount?.accountNo) {
    items.push({
      id: PRIMARY_ACCOUNT_ID,
      kind: "primary",
      name: profile.primaryAccount.accountName || "대표 계좌",
      badge: profile.primaryAccount.accountType || "대표",
      rawAccountNumber: profile.primaryAccount.accountNo,
      accountNumber: formatAccountNumber(profile.primaryAccount.accountNo),
      supportText: "연결된 입출금 대표 계좌",
      valueLabel: "잔액",
      valueText: formatKRW(profile.primaryAccount.balance ?? 0),
    });
  }

  if (profile.investmentAccount?.investmentAccountNo) {
    items.push({
      id: INVESTMENT_ACCOUNT_ID,
      kind: "investment",
      name: profile.investmentAccount.investmentAccountName || "투자 계좌",
      badge: formatInvestmentStatus(profile.investmentAccount.status),
      rawAccountNumber: profile.investmentAccount.investmentAccountNo,
      accountNumber: formatAccountNumber(
        profile.investmentAccount.investmentAccountNo,
      ),
      supportText: "주식 투자 전용 계좌",
      valueLabel: "연결 계좌",
      valueText: profile.investmentAccount.linkedCashAccountNo
        ? maskAccountNumber(profile.investmentAccount.linkedCashAccountNo)
        : "-",
    });
  }

  return items;
};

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
  const navigate = useNavigate();
  const { accountId } = useParams();
  const [profileState, setProfileState] =
    useState<LoadableState<ProfileResponse>>(initialProfileState);
  const [closeError, setCloseError] = useState<string | null>(null);
  const [closeSuccess, setCloseSuccess] = useState<string | null>(null);
  const [isClosingAccount, setIsClosingAccount] = useState(false);

  const requestedAccountId = isAccountManagementAccountId(accountId)
    ? accountId
    : null;

  const loadProfile = useEffectEvent(async () => {
    setProfileState((current) => ({
      ...current,
      loading: true,
      error: null,
    }));

    try {
      const response = await getMyProfile();

      setProfileState({
        data: response.data,
        loading: false,
        error: null,
      });
    } catch (error) {
      setProfileState({
        data: null,
        loading: false,
        error: getErrorMessage(error),
      });
    }
  });

  useEffect(() => {
    void loadProfile();
  }, []);

  const accountItems = useMemo(
    () => buildAccountItems(profileState.data),
    [profileState.data],
  );

  const selectedAccount = useMemo(() => {
    if (accountItems.length === 0) {
      return null;
    }

    if (requestedAccountId) {
      return (
        accountItems.find((item) => item.id === requestedAccountId) ??
        accountItems[0]
      );
    }

    return accountItems[0];
  }, [accountItems, requestedAccountId]);

  const handleCloseAccount = async () => {
    if (!selectedAccount || isClosingAccount) {
      return;
    }

    setCloseError(null);
    setCloseSuccess(null);

    if (selectedAccount.kind !== "primary") {
      setCloseError("입출금 대표 계좌만 해지할 수 있습니다.");
      return;
    }

    const confirmed = window.confirm(
      "계좌를 해지할까요? 잔액이 남아 있으면 먼저 다른 계좌로 옮겨 주세요.",
    );

    if (!confirmed) {
      return;
    }

    try {
      setIsClosingAccount(true);

      const response = await closeDemandDepositAccount({
        accountNo: selectedAccount.rawAccountNumber,
      });

      setCloseSuccess(
        response.responseMessage || "계좌 해지가 완료되었습니다.",
      );
      await loadProfile();
      navigate("/account/manage", { replace: true });
    } catch (error) {
      setCloseError(getErrorMessage(error));
    } finally {
      setIsClosingAccount(false);
    }
  };

  const cardTheme =
    selectedAccount?.kind === "investment"
      ? {
          containerClass:
            "border-[#24315B] bg-[linear-gradient(145deg,#1d2440_0%,#29365e_55%,#4256de_100%)]",
          badgeClass: "bg-white/12 text-white",
          nameClass: "text-white",
          subTextClass: "text-white/75",
          valueLabelClass: "text-white/60",
          valueClass: "text-white",
        }
      : {
          containerClass:
            "border-[#E5E7EF] bg-[linear-gradient(135deg,#f6fbef_0%,#f2f7f3_40%,#eef2ff_100%)]",
          badgeClass: "bg-[#EEEBFF] text-primary",
          nameClass: "text-[#232638]",
          subTextClass: "text-[#7B8296]",
          valueLabelClass: "text-[#7B8296]",
          valueClass: "text-[#111319]",
        };

  return (
    <section className="h-[calc(100dvh-56px)] overflow-y-auto bg-white px-5 pb-10 pt-8">
      {closeSuccess ? (
        <section className="mb-6 rounded-[20px] border border-[#D6ECD6] bg-[#F5FFF5] px-5 py-4 text-[14px] font-medium text-[#4B8F55] shadow-[0_8px_18px_rgba(31,35,52,0.03)]">
          {closeSuccess}
        </section>
      ) : null}

      {closeError ? (
        <section className="mb-6 rounded-[20px] border border-[#F1D4D4] bg-[#FFF7F7] px-5 py-4 text-[14px] font-medium text-[#BF4D4D] shadow-[0_8px_18px_rgba(31,35,52,0.03)]">
          {closeError}
        </section>
      ) : null}

      {profileState.loading ? (
        <section className="rounded-[20px] border border-[#E5E7EF] bg-gray-100 px-6 py-5 shadow-[0_8px_18px_rgba(31,35,52,0.03)]">
          <div className="h-7 w-40 animate-pulse rounded-full bg-white/80" />
          <div className="mt-3 h-5 w-32 animate-pulse rounded-full bg-white/80" />
          <div className="mt-6 h-9 w-44 animate-pulse rounded-full bg-white/80" />
        </section>
      ) : null}

      {!profileState.loading && profileState.error ? (
        <section className="rounded-[20px] border border-[#F1D4D4] bg-[#FFF7F7] px-5 py-5 text-center shadow-[0_8px_18px_rgba(31,35,52,0.03)]">
          <p className="text-[15px] font-semibold text-[#BF4D4D]">
            계좌 정보를 불러오지 못했어요.
          </p>
          <p className="mt-2 text-[13px] leading-6 text-[#8F6161]">
            {profileState.error}
          </p>
          <button
            type="button"
            onClick={() => void loadProfile()}
            className="mt-4 rounded-full bg-white px-4 py-2 text-[12px] font-bold text-[#BF4D4D]"
          >
            다시 시도
          </button>
        </section>
      ) : null}

      {!profileState.loading && !profileState.error && selectedAccount ? (
        <section
          className={`rounded-[20px] border px-6 py-5 shadow-[0_8px_18px_rgba(31,35,52,0.03)] ${cardTheme.containerClass}`}
        >
          <div className="flex items-center gap-2">
            <p
              className={`text-[22px] font-semibold leading-tight tracking-[-0.04em] ${cardTheme.nameClass}`}
            >
              {selectedAccount.name}
            </p>
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-medium ${cardTheme.badgeClass}`}
            >
              {selectedAccount.badge}
            </span>
          </div>
          <p className={`mt-2 text-[15px] font-normal ${cardTheme.subTextClass}`}>
            {selectedAccount.accountNumber}
          </p>
          <p className={`mt-2 text-[13px] font-medium ${cardTheme.subTextClass}`}>
            {selectedAccount.supportText}
          </p>
          <p
            className={`mt-5 text-[12px] font-semibold tracking-[0.04em] ${cardTheme.valueLabelClass}`}
          >
            {selectedAccount.valueLabel}
          </p>
          <p
            className={`mt-1 text-[27px] font-bold leading-none tracking-[-0.04em] ${cardTheme.valueClass}`}
          >
            {selectedAccount.valueText}
          </p>
        </section>
      ) : null}

      {!profileState.loading &&
      !profileState.error &&
      !selectedAccount &&
      accountItems.length === 0 ? (
        <section className="rounded-[20px] border border-[#E5E7EF] bg-[#F8F9FB] px-5 py-5 shadow-[0_8px_18px_rgba(31,35,52,0.03)]">
          <p className="text-[15px] font-semibold text-[#25293A]">
            연결된 계좌가 없습니다.
          </p>
          <p className="mt-2 text-[13px] leading-6 text-[#6F7484]">
            프로필에서 금융 연동이나 계좌 개설 상태를 먼저 확인해 주세요.
          </p>
        </section>
      ) : null}

      <section className="mt-12 space-y-8">
        {menuRows.map((item) => (
          <Link
            key={item.id}
            to={
              item.id === "password" && selectedAccount
                ? `/account/settings/password/${selectedAccount.id}`
                : item.id === "nickname" && selectedAccount
                  ? `/account/settings/nickname/${selectedAccount.id}`
                  : item.id === "limit" && selectedAccount
                    ? `/account/settings/limit/${selectedAccount.id}`
                  : item.to
            }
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
          onClick={() => {
            void handleCloseAccount();
          }}
          disabled={isClosingAccount}
          className="inline-flex items-center gap-3 text-[17px] font-normal text-red disabled:opacity-50"
        >
          <span className="flex h-5 w-5 items-center justify-center text-red">
            <MenuIcon type="delete" />
          </span>
          {isClosingAccount ? "계좌 해지 처리 중..." : "계좌 해지 하기"}
        </button>

        {selectedAccount?.kind === "investment" ? (
          <p className="mt-3 text-[12px] leading-5 text-[#8B90A0]">
            현재 해지 API는 입출금 대표 계좌에만 연결되어 있습니다.
          </p>
        ) : (
          <p className="mt-3 text-[12px] leading-5 text-[#8B90A0]">
            잔액이 남아 있으면 해지가 거절될 수 있습니다.
          </p>
        )}
      </div>
    </section>
  );
};

export default AccountManagementPage;
