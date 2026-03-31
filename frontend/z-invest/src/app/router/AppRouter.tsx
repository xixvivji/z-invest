// // terms
import ServiceTermPage from "@/pages/terms/ServiceTermPage";
import PrivacyTermPage from "@/pages/terms/PrivacyTermPage";
import FinanceTermPage from "@/pages/terms/FinanceTermPage";
import MarketingTermPage from "@/pages/terms/MarketingTermPage";
// AppRouter.tsx

import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useIsPWA } from "@/hooks/useIsPWA";
import LandingPage, { LANDING_VISITED_KEY } from "@/pages/landing/LandingPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
import PushNotificationBootstrap from "@/widgets/push-notification/PushNotificationBootstrap";
import GroupNotificationListener from "@/widgets/group-notification/GroupNotificationListener";

// layouts
import HeaderLayout from "@/app/layouts/HeaderLayout";
import HeaderBottomLayout from "@/app/layouts/HeaderBottomLayout";
import BottomTabLayout from "@/app/layouts/BottomTabLayout";
import EmptyLayout from "@/app/layouts/EmptyLayout";

// splash & login
import SplashPage from "@/pages/splash/SplashPage";
import LoginPage from "@/pages/login/LoginPage";

// account open
import AccountOpenStep1Page from "@/pages/account-open/step1/AccountOpenStep1Page";
import AccountOpenStep2Page from "@/pages/account-open/step2/AccountOpenStep2Page";
import AccountOpenStep3Page from "@/pages/account-open/step3/AccountOpenStep3Page";
import AccountOpenCompletePage from "@/pages/account-open/complete/AccountOpenCompletePage";

// feed
import FeedHomePage from "@/pages/feed/home/FeedHomePage";
import FeedUploadPage from "@/pages/feed/upload/FeedUploadPage";
import FeedSearchPage from "@/pages/feed/search/FeedSearchPage";

// group account
import GroupAccountHomePage from "@/pages/group-account/home/GroupAccountHomePage";
import GroupAccountCreatePage from "@/pages/group-account/create/GroupAccountCreatePage";
import GroupAccountVotePage from "@/pages/group-account/vote/GroupAccountVotePage";
import GroupAccountVoteProgressPage from "@/pages/group-account/vote-progress/GroupAccountVoteProgressPage";
import GroupAccountVoteSuccessPage from "@/pages/group-account/vote-success/GroupAccountVoteSuccessPage";
import GroupAccountVoteFailPage from "@/pages/group-account/vote-fail/GroupAccountVoteFailPage";
import GroupAccountConfirmInvestPage from "@/pages/group-account/confirm-invest/GroupAccountConfirmInvestPage";
import GroupAccountListPage from "@/pages/group-account/list/GroupAccountListPage";
import GroupAccountDissolutionVotePage from "../../pages/group-account/dissolution-vote/GroupAccountDissolutionVotePage";

// portfolio
import PortfolioHomePage from "@/pages/portfolio/home/PortfolioHomePage";
import GroupPortfolioPage from "@/pages/portfolio/group/GroupPortfolioPage";

// stock
import StockHomePage from "@/pages/stock/home/StockHomePage";
import StockBuySellPage from "@/pages/stock/buy/StockBuySellPage";

// invest
import HoldingsPage from "@/pages/invest/holdings/HoldingsPage";
import FavoritesPage from "@/pages/invest/favorites/FavoritesPage";
import RecentViewedPage from "@/pages/invest/recent/RecentViewedPage";
import OrdersPage from "@/pages/invest/orders/OrdersPage";
import BalancePage from "@/pages/invest/balance/BalancePage";

// profile
import ProfileHomePage from "@/pages/profile/home/ProfileHomePage";
import ProfileEditPage from "@/pages/profile/edit/ProfileEditPage";
import ProfileSettingsPage from "@/pages/profile/settings/ProfileSettingsPage";
import FollowListPage from "@/pages/profile/follows/FollowListPage";
import UserProfilePage from "@/pages/profile/user/UserProfilePage";

// account manage
import AccountManagementPage from "@/pages/account/manage/AccountManagementPage";
import AccountSettingsPage from "@/pages/account/settings/AccountSettingsPage";
import ChangeAccountNicknamePage from "@/pages/account/settings/ChangeAccountNicknamePage";
import ChangeAccountPasswordPage from "@/pages/account/settings/ChangeAccountPasswordPage";
import ChangeTransferLimitPage from "@/pages/account/settings/ChangeTransferLimitPage";

// transfer
import TransferSelectPage from "@/pages/transfer/select/TransferSelectPage";
import TransferAmountPage from "@/pages/transfer/amount/TransferAmountPage";
import TransferConfirmPage from "@/pages/transfer/confirm/TransferConfirmPage";
import TransferCompletePage from "@/pages/transfer/complete/TransferCompletePage";
import TransferHistoryPage from "@/pages/transfer/history/TransferHistoryPage";

// investment test
import InvestmentTest1Page from "@/pages/investment-test/test/InvestmentTest1Page";
import InvestmentTestResultPage from "@/pages/investment-test/result/InvestmentTestResultPage";

// admin
import AdminLoginPage from "@/pages/admin/AdminLoginPage";

// faq
import FaqPage from "@/pages/faq/FaqPage";

// quiz
import DailyQuizPage from "@/pages/quiz/DailyQuizPage";

/**
 * `/` 진입점
 * - PWA 실행 중이거나 이미 방문한 적 있으면 → /splash (기존 인증 플로우)
 * - 최초 브라우저 방문이면 → LandingPage
 * - `/landing` URL로 직접 접근하면 항상 LandingPage 표시
 */
function RootPage() {
  const isPWA = useIsPWA();
  // 렌더마다 localStorage를 재읽으면 LandingPage가 플래그를 저장한 직후
  // 다른 컴포넌트(FCM 등)의 리렌더로 인해 hasVisited=true로 바뀌어 튕기는 버그 발생.
  // useState 초기화 함수를 사용해 최초 마운트 시 딱 1회만 읽는다.
  const [hasVisited] = useState(() =>
    Boolean(localStorage.getItem(LANDING_VISITED_KEY)),
  );

  if (isPWA || hasVisited) return <Navigate to="/splash" replace />;
  return <LandingPage />;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <PushNotificationBootstrap />
      <GroupNotificationListener />
      <Routes>
        {/* Empty Layout */}
        <Route element={<EmptyLayout />}>
          <Route path="/" element={<RootPage />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/splash" element={<SplashPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/account-open/complete"
            element={<AccountOpenCompletePage />}
          />
          <Route path="/quiz" element={<DailyQuizPage />} />
          <Route path="/transfer/confirm" element={<TransferConfirmPage />} />
          <Route
            path="/group-account/create"
            element={<GroupAccountCreatePage />}
          />
          <Route
            path="/group-account/vote-success"
            element={<GroupAccountVoteSuccessPage />}
          />
          <Route
            path="/group-account/vote-fail"
            element={<GroupAccountVoteFailPage />}
          />
          <Route path="/admin/login" element={<AdminLoginPage />} />
        </Route>

        {/* Header Layout */}
        <Route element={<HeaderLayout />}>
          <Route path="/faq" element={<FaqPage />} />
          {/* account open */}
          <Route
            path="/account-open/step1"
            element={<AccountOpenStep1Page />}
          />
          <Route
            path="/account-open/step2"
            element={<AccountOpenStep2Page />}
          />
          <Route
            path="/account-open/step3"
            element={<AccountOpenStep3Page />}
          />

          {/* feed */}
          <Route path="/feed/upload" element={<FeedUploadPage />} />
          <Route path="/feed/search" element={<FeedSearchPage />} />

          {/* group account */}
          <Route
            path="/group-account/confirm-invest"
            element={<GroupAccountConfirmInvestPage />}
          />

          {/* stock */}
          <Route path="/stock" element={<StockHomePage />} />
          <Route path="/stock/:stockCode" element={<StockHomePage />} />
          <Route path="/stock/buy" element={<StockBuySellPage />} />
          <Route path="/stock/sell" element={<StockBuySellPage />} />

          {/* profile */}
          <Route path="/profile/edit" element={<ProfileEditPage />} />
          <Route path="/profile/settings" element={<ProfileSettingsPage />} />
          <Route path="/profile/follows" element={<FollowListPage />} />
          <Route path="/profile/user" element={<UserProfilePage />} />

          {/* account manage */}
          <Route path="/account/manage" element={<AccountManagementPage />} />
          <Route
            path="/account/manage/:accountId"
            element={<AccountManagementPage />}
          />
          <Route path="/account/settings" element={<AccountSettingsPage />} />
          <Route
            path="/account/settings/nickname"
            element={<ChangeAccountNicknamePage />}
          />
          <Route
            path="/account/settings/nickname/:accountId"
            element={<ChangeAccountNicknamePage />}
          />
          <Route
            path="/account/settings/password"
            element={<ChangeAccountPasswordPage />}
          />
          <Route
            path="/account/settings/password/:accountId"
            element={<ChangeAccountPasswordPage />}
          />
          <Route
            path="/account/settings/limit"
            element={<ChangeTransferLimitPage />}
          />
          <Route
            path="/account/settings/limit/:accountId"
            element={<ChangeTransferLimitPage />}
          />

          {/* transfer */}
          <Route path="/transfer/select" element={<TransferSelectPage />} />
          <Route path="/transfer/amount" element={<TransferAmountPage />} />
          <Route path="/transfer/complete" element={<TransferCompletePage />} />
          <Route path="/transfer/history" element={<TransferHistoryPage />} />
          <Route
            path="/transfer/history/:accountId"
            element={<TransferHistoryPage />}
          />

          {/* terms */}
          <Route path="/service-term" element={<ServiceTermPage />} />
          <Route path="/privacy-term" element={<PrivacyTermPage />} />
          <Route path="/finance-term" element={<FinanceTermPage />} />
          <Route path="/marketing-term" element={<MarketingTermPage />} />

          {/* investment test */}
          <Route path="/investment-test" element={<InvestmentTest1Page />} />
          <Route
            path="/investment-test/result"
            element={<InvestmentTestResultPage />}
          />
        </Route>

        {/* Header + Bottom Layout */}
        <Route element={<HeaderBottomLayout />}>
          <Route path="/group-account" element={<GroupAccountHomePage />} />
          <Route
            path="/group-account/vote"
            element={<GroupAccountVotePage />}
          />
          <Route
            path="/group-account/vote-progress"
            element={<GroupAccountVoteProgressPage />}
          />
          <Route
            path="/group-account/list"
            element={<GroupAccountListPage />}
          />
          <Route
            path="/group-account/dissolution-vote"
            element={<GroupAccountDissolutionVotePage />}
          />

          <Route path="/portfolio/group" element={<GroupPortfolioPage />} />

          <Route path="/invest/holdings" element={<HoldingsPage />} />
          <Route path="/invest/favorites" element={<FavoritesPage />} />
          <Route path="/invest/recent" element={<RecentViewedPage />} />
          <Route path="/invest/orders" element={<OrdersPage />} />
          <Route path="/invest/balance" element={<BalancePage />} />

          <Route path="/profile" element={<ProfileHomePage />} />
        </Route>

        {/* BottomTab Layout */}
        <Route element={<BottomTabLayout />}>
          <Route path="/feed" element={<FeedHomePage />} />
          <Route path="/portfolio" element={<PortfolioHomePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
