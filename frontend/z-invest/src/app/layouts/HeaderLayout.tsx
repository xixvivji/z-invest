// header layout

// AccountOpenStep1Page, AccountOpenStep2Page, AccountOpenStep3Page, AccountOpenStep4Page
// FeedUploadPage, FeedSearchPage
// GroupAccountVoteSuccessPage, GroupAccountVoteFailPage, GroupAccountCreatePage, GroupAccountConfirmInvestPage
// StockHomePage, StockBuyPage, StockSellPage
// ProfileSettingsPage, ProfileEditPage, UserProfilePage,
// InvestmentTest1Page, InvestmentTestResultPage
// TransferSelectPage, TransferAmountPag, TransferCompletePage, TransferHistoryPage
// AccountSettingsPage, AccountManagementPage, ChangeAccountPasswordPage, ChangeAccountNicknamePag, ChangeTransferLimitPage

import { Outlet, useLocation } from "react-router-dom";
import Header from "@/widgets/header/Header";

const HEADER_TITLES: Record<string, string> = {
  "/account/settings": "계좌 설정",
  "/profile/edit": "프로필 편집",
  "/profile/settings": "설정",
};

const HeaderLayout = () => {
  const { pathname } = useLocation();

  return (
    <>
      <Header title={HEADER_TITLES[pathname]} />
      <main className="pt-14">
        <Outlet />
      </main>
    </>
  );
};

export default HeaderLayout;
