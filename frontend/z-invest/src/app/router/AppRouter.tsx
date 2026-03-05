import { BrowserRouter, Routes, Route } from "react-router-dom";

// splash & login 스플래시, 로그인
import SplashPage from "@/pages/splash/SplashPage";
import LoginPage from "@/pages/login/LoginPage";

// account open 계좌 개설
import AccountOpenStep1Page from "@/pages/account-open/step1/AccountOpenStep1Page";
import AccountOpenStep2Page from "@/pages/account-open/step2/AccountOpenStep2Page";
import AccountOpenStep3Page from "@/pages/account-open/step3/AccountOpenStep3Page";
import AccountOpenStep4Page from "@/pages/account-open/step4/AccountOpenStep4Page";
import AccountOpenCompletePage from "@/pages/account-open/complete/AccountOpenCompletePage";

// feed 숏폼 피드
import FeedHomePage from "@/pages/feed/home/FeedHomePage";
import FeedUploadPage from "@/pages/feed/upload/FeedUploadPage";
import FeedSearchPage from "@/pages/feed/search/FeedSearchPage";

// group account 모임 통장
import GroupAccountHomePage from "@/pages/group-account/home/GroupAccountHomePage";
import GroupAccountCreatePage from "@/pages/group-account/create/GroupAccountCreatePage";
import GroupAccountVoteProgressPage from "@/pages/group-account/vote-progress/GroupAccountVoteProgressPage";
import GroupAccountVoteSuccessPage from "@/pages/group-account/vote-success/GroupAccountVoteSuccessPage";
import GroupAccountVoteFailPage from "@/pages/group-account/vote-fail/GroupAccountVoteFailPage";
import GroupAccountConfirmInvestPage from "@/pages/group-account/confirm-invest/GroupAccountConfirmInvestPage";

// portfolio 포트폴리오
import PortfolioHomePage from "@/pages/portfolio/home/PortfolioHomePage";
import GroupPortfolioPage from "@/pages/portfolio/group/GroupPortfolioPage";

// stock 주식
import StockHomePage from "@/pages/stock/home/StockHomePage";
import StockBuyPage from "@/pages/stock/buy/StockBuyPage";
import StockSellPage from "@/pages/stock/sell/StockSellPage";

// invest 투자
import HoldingsPage from "@/pages/invest/holdings/HoldingsPage";
import FavoritesPage from "@/pages/invest/favorites/FavoritesPage";
import RecentViewedPage from "@/pages/invest/recent/RecentViewedPage";
import OrdersPage from "@/pages/invest/orders/OrdersPage";

// profile 프로필
import ProfileHomePage from "@/pages/profile/home/ProfileHomePage";
import ProfileEditPage from "@/pages/profile/edit/ProfileEditPage";
import ProfileSettingsPage from "@/pages/profile/settings/ProfileSettingsPage";
import UserProfilePage from "@/pages/profile/user/UserProfilePage";

// transfer 이체
import TransferSelectPage from "@/pages/transfer/select/TransferSelectPage";
import TransferAmountPage from "@/pages/transfer/amount/TransferAmountPage";
import TransferConfirmPage from "@/pages/transfer/confirm/TransferConfirmPage";
import TransferCompletePage from "@/pages/transfer/complete/TransferCompletePage";
import TransferHistoryPage from "@/pages/transfer/history/TransferHistoryPage";

// investment test 투자 성향 테스트
import InvestmentTest1Page from "@/pages/investment-test/test/InvestmentTest1Page";
import InvestmentTestResultPage from "@/pages/investment-test/result/InvestmentTestResultPage";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* splash */}
        <Route path="/" element={<SplashPage />} />

        {/* login */}
        <Route path="/login" element={<LoginPage />} />

        {/* account open */}
        <Route path="/account-open/step1" element={<AccountOpenStep1Page />} />
        <Route path="/account-open/step2" element={<AccountOpenStep2Page />} />
        <Route path="/account-open/step3" element={<AccountOpenStep3Page />} />
        <Route path="/account-open/step4" element={<AccountOpenStep4Page />} />
        <Route
          path="/account-open/complete"
          element={<AccountOpenCompletePage />}
        />

        {/* feed */}
        <Route path="/feed" element={<FeedHomePage />} />
        <Route path="/feed/upload" element={<FeedUploadPage />} />
        <Route path="/feed/search" element={<FeedSearchPage />} />

        {/* group account */}
        <Route path="/group-account" element={<GroupAccountHomePage />} />
        <Route
          path="/group-account/create"
          element={<GroupAccountCreatePage />}
        />
        <Route
          path="/group-account/vote-progress"
          element={<GroupAccountVoteProgressPage />}
        />
        <Route
          path="/group-account/vote-success"
          element={<GroupAccountVoteSuccessPage />}
        />
        <Route
          path="/group-account/vote-fail"
          element={<GroupAccountVoteFailPage />}
        />
        <Route
          path="/group-account/confirm-invest"
          element={<GroupAccountConfirmInvestPage />}
        />

        {/* portfolio */}
        <Route path="/portfolio" element={<PortfolioHomePage />} />
        <Route path="/portfolio/group" element={<GroupPortfolioPage />} />

        {/* stock */}
        <Route path="/stock" element={<StockHomePage />} />
        <Route path="/stock/buy" element={<StockBuyPage />} />
        <Route path="/stock/sell" element={<StockSellPage />} />

        {/* invest */}
        <Route path="/invest/holdings" element={<HoldingsPage />} />
        <Route path="/invest/favorites" element={<FavoritesPage />} />
        <Route path="/invest/recent" element={<RecentViewedPage />} />
        <Route path="/invest/orders" element={<OrdersPage />} />

        {/* profile */}
        <Route path="/profile" element={<ProfileHomePage />} />
        <Route path="/profile/edit" element={<ProfileEditPage />} />
        <Route path="/profile/settings" element={<ProfileSettingsPage />} />
        <Route path="/profile/user" element={<UserProfilePage />} />

        {/* transfer */}
        <Route path="/transfer/select" element={<TransferSelectPage />} />
        <Route path="/transfer/amount" element={<TransferAmountPage />} />
        <Route path="/transfer/confirm" element={<TransferConfirmPage />} />
        <Route path="/transfer/complete" element={<TransferCompletePage />} />
        <Route path="/transfer/history" element={<TransferHistoryPage />} />

        {/* investment test */}
        <Route path="/investment-test" element={<InvestmentTest1Page />} />
        <Route
          path="/investment-test/result"
          element={<InvestmentTestResultPage />}
        />
      </Routes>
    </BrowserRouter>
  );
}
