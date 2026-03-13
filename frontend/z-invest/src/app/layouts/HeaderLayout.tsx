// header layout

// AccountOpenStep1Page, AccountOpenStep2Page, AccountOpenStep3Page, AccountOpenStep4Page
// FeedUploadPage, FeedSearchPage
// GroupAccountVoteSuccessPage, GroupAccountVoteFailPage, GroupAccountCreatePage, GroupAccountConfirmInvestPage
// StockHomePage, StockBuyPage, StockSellPage
// ProfileSettingsPage, ProfileEditPage, UserProfilePage,
// InvestmentTest1Page, InvestmentTestResultPage
// TransferSelectPage, TransferAmountPag, TransferCompletePage, TransferHistoryPage
// AccountSettingsPage, AccountManagementPage, ChangeAccountPasswordPage, ChangeAccountNicknamePag, ChangeTransferLimitPage

import type { ReactNode } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "@/widgets/header/Header";

const getHeaderTitle = (pathname: string): ReactNode => {
  if (pathname.startsWith("/account/manage")) {
    return (
      <span className="text-[17px] font-normal text-gray-900">계좌 관리</span>
    );
  }
  if (pathname.startsWith("/transfer/history")) return "이체 내역";
  if (pathname === "/account/settings") {
    return (
      <span className="text-[17px] font-normal text-gray-900">계좌 설정</span>
    );
  }
  if (pathname === "/group-account/confirm-invest") {
    return (
      <span className="text-[17px] font-normal text-gray-900">투자 확정</span>
    );
  }

  const titles: Record<string, string> = {
    "/account/settings/limit": "이체 한도 변경",
    "/account/settings/nickname": "계좌 별명 수정",
    "/account/settings/password": "계좌 비밀번호 변경",
    "/profile/edit": "프로필 편집",
    "/profile/settings": "설정",
    "/transfer/amount": "이체",
    "/transfer/select": "이체",
  };

  return titles[pathname];
};

const HeaderLayout = () => {
  const { pathname } = useLocation();
  const isStockRoute = pathname.startsWith("/stock");
  const isAccountOpenRoute = pathname.startsWith("/account-open/");
  const isInvestmentTestRoute = pathname.startsWith("/investment-test");

  if (isStockRoute || isAccountOpenRoute || isInvestmentTestRoute) {
    return <Outlet />;
  }

  return (
    <>
      <Header title={getHeaderTitle(pathname)} />
      <main className="pt-14">
        <Outlet />
      </main>
    </>
  );
};

export default HeaderLayout;
