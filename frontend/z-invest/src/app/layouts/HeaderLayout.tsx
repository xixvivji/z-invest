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
//import Navbar from "@/widgets/navbar/Navbar";

const HeaderLayout = () => {
  return (
    <>
      {/* <Navbar /> */}
      <main>
        <Outlet />
      </main>
    </>
  );
};

export default HeaderLayout;
