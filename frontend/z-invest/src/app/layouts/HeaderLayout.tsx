// header layout

// AccountOpenStep1Page, AccountOpenStep2Page, AccountOpenStep3Page, AccountOpenStep4Page
// FeedUploadPage, FeedSearchPage
// GroupAccountVoteSuccessPage, GroupAccountVoteFailPage, GroupAccountCreatePage, GroupAccountConfirmInvestPage
// StockHomePage, StockBuyPage, StockSellPage
// ProfileSettingsPage, ProfileEditPage, UserProfilePage,
// InvestmentTest1Page, InvestmentTestResultPage
// TransferSelectPage, TransferAmountPag, TransferCompletePage, TransferHistoryPage
// AccountSettingsPage, AccountManagementPage, ChangeAccountPasswordPage, ChangeAccountNicknamePag, ChangeTransferLimitPage

import { Outlet } from "react-router-dom";
import Header from "@/widgets/header/Header";

const HeaderLayout = () => {
  return (
    <>
      <Header />
      <main className="pt-14">
        <Outlet />
      </main>
    </>
  );
};

export default HeaderLayout;
