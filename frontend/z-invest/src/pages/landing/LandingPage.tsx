import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LandingNavbar from "@/components/landing/LandingNavbar";
import LandingHero from "@/components/landing/LandingHero";
import LandingFeatures from "@/components/landing/LandingFeatures";
import LandingFeedDemo from "@/components/landing/LandingFeedDemo";
import LandingGroupSection from "@/components/landing/LandingGroupSection";
import LandingAISection from "@/components/landing/LandingAISection";
import LandingHowItWorks from "@/components/landing/LandingHowItWorks";
import LandingCTA from "@/components/landing/LandingCTA";
import LandingPageFooter from "@/components/landing/LandingPageFooter";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export const LANDING_VISITED_KEY = "z_landing_visited";

const LandingPage = () => {
  const navigate = useNavigate();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // 마운트 시 즉시 저장하면 FCM 등 다른 컴포넌트의 리렌더로 인해
  // RootPage가 재실행되어 바로 /splash로 튕기는 버그가 있음.
  // 사용자가 명시적으로 CTA를 누를 때만 플래그를 저장한다.
  const continueToWeb = () => {
    localStorage.setItem(LANDING_VISITED_KEY, "true");
    navigate("/splash");
  };

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      const prompt = deferredPrompt;
      setDeferredPrompt(null); // 먼저 null로 비워야 브라우저가 재발생시킨 이벤트를 새로 캡처 가능
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome === "accepted") return;
      // dismissed: 랜딩페이지에 머물기. 브라우저가 beforeinstallprompt를 재발생시키면
      // 위의 useEffect 리스너가 다시 잡아서 버튼이 복원됨.
      return;
    }
    // deferredPrompt가 없는 환경(iOS, 이미 설치됨, 미지원 브라우저) → 웹으로 진행
    continueToWeb();
  };

  return (
    <div className="overflow-x-hidden">
      <LandingNavbar onInstallApp={handleInstallApp} onContinueWeb={continueToWeb} />
      <LandingHero onInstallApp={handleInstallApp} onContinueWeb={continueToWeb} />
      <LandingFeatures />
      <LandingFeedDemo />
      <LandingGroupSection />
      <LandingAISection />
      <LandingHowItWorks />
      <LandingCTA onInstallApp={handleInstallApp} onContinueWeb={continueToWeb} />
      <LandingPageFooter />
    </div>
  );
};

export default LandingPage;
