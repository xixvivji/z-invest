// header layout

// AccountOpenStep1Page, AccountOpenStep2Page, AccountOpenStep3Page
// FeedUploadPage, FeedSearchPage
// GroupAccountVoteSuccessPage, GroupAccountVoteFailPage, GroupAccountCreatePage, GroupAccountConfirmInvestPage
// StockHomePage, StockBuyPage, StockSellPage
// ProfileSettingsPage, ProfileEditPage, UserProfilePage,
// InvestmentTest1Page, InvestmentTestResultPage
// TransferSelectPage, TransferAmountPag, TransferCompletePage, TransferHistoryPage
// AccountSettingsPage, AccountManagementPage, ChangeAccountPasswordPage, ChangeAccountNicknamePag, ChangeTransferLimitPage

import type { ReactNode } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Header from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";

type HeaderTheme = {
  wrapperClassName?: string;
  mainClassName?: string;
  backgroundClass?: string;
  borderColor?: string;
};

const getHeaderTheme = (pathname: string): HeaderTheme => {
  if (pathname.startsWith("/account/settings/password")) {
    return {
      wrapperClassName: "bg-transparent",
      mainClassName: "min-h-screen bg-transparent pt-14",
      backgroundClass:
        "bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65",
      borderColor: "border-gray-100",
    };
  }

  if (pathname === "/profile/user") {
    return {
      mainClassName: "pt-14",
      borderColor: "border-transparent",
      backgroundClass: "bg-white/75 backdrop-blur-md",
    };
  }

  return {
    mainClassName: "pt-14",
    backgroundClass:
      "bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65",
  };
};

const getHeaderTitle = (pathname: string, search: string): ReactNode => {
  const searchParams = new URLSearchParams(search);
  const isDepositMode = searchParams.get("mode") === "deposit";

  if (pathname.startsWith("/account/manage")) {
    return (
      <span className="text-[17px] font-bold text-gray-900">계좌 관리</span>
    );
  }
  if (pathname.startsWith("/account/settings/password")) {
    return (
      <span className="text-[17px] font-bold text-gray-900">
        계좌 비밀번호 변경
      </span>
    );
  }
  if (pathname.startsWith("/account/settings/nickname")) {
    return (
      <span className="text-[17px] font-bold text-gray-900">
        계좌 별명 수정
      </span>
    );
  }
  if (pathname.startsWith("/account/settings/limit")) {
    return (
      <span className="text-[17px] font-bold text-gray-900">
        이체 한도 변경
      </span>
    );
  }
  if (pathname.startsWith("/transfer/history")) {
    return (
      <span className="text-[17px] font-bold text-gray-900">이체 내역</span>
    );
  }
  if (pathname === "/account/settings") {
    return (
      <span className="text-[17px] font-bold text-gray-900">계좌 설정</span>
    );
  }
  if (pathname === "/group-account/confirm-invest") {
    return (
      <span className="text-[17px] font-normal text-gray-900">투자 확정</span>
    );
  }

  const titles: Record<string, ReactNode> = {
    "/account/settings/limit": (
      <span className="text-[17px] font-bold text-gray-900">
        이체 한도 변경
      </span>
    ),
    "/profile/edit": (
      <span className="text-[17px] font-bold text-gray-900">프로필 편집</span>
    ),
    "/profile/settings": (
      <span className="text-[17px] font-bold text-gray-900">설정</span>
    ),
    "/transfer/amount": (
      <span className="text-[17px] font-bold text-gray-900">
        {isDepositMode ? "예수금 충전" : "이체"}
      </span>
    ),
    "/transfer/select": (
      <span className="text-[17px] font-bold text-gray-900">이체</span>
    ),
  };

  return titles[pathname];
};

const HeaderLayout = () => {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const isStockRoute = pathname.startsWith("/stock");
  const isAccountOpenRoute = pathname.startsWith("/account-open/");
  const isInvestmentTestRoute = pathname.startsWith("/investment-test");
  const headerTheme = getHeaderTheme(pathname);
  const isDepositMode = new URLSearchParams(search).get("mode") === "deposit";
  const transferCompleteLeftContent =
    pathname === "/transfer/complete" ? (
      <button
        type="button"
        onClick={() =>
          navigate(isDepositMode ? "/invest/balance" : "/transfer/history")
        }
        className="flex h-10 w-10 items-center justify-start text-gray-800 active:opacity-50"
        aria-label={
          isDepositMode ? "투자 잔고로 이동" : "이체 내역으로 이동"
        }
      >
        <span
          className="h-5 w-5 bg-current"
          style={getIconStyle("/icons/header/back.svg")}
        />
      </button>
    ) : undefined;

  if (isStockRoute || isAccountOpenRoute || isInvestmentTestRoute) {
    return <Outlet />;
  }

  return (
    <div className={headerTheme.wrapperClassName}>
      <Header
        title={getHeaderTitle(pathname, search)}
        backgroundClass={headerTheme.backgroundClass}
        borderColor={headerTheme.borderColor}
        leftContent={transferCompleteLeftContent}
      />
      <main className={headerTheme.mainClassName}>
        <div className="mx-auto max-w-[480px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default HeaderLayout;
