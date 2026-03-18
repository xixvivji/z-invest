import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SplashScreen } from "@/widgets/Splash/splash-screen";
import { getMe } from "@/shared/api/auth";

const SPLASH_DURATION_MS = 5000;
const SPLASH_STEPS = 100;
const STEP_INTERVAL_MS = SPLASH_DURATION_MS / SPLASH_STEPS;

export function SplashPage() {
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let currentStep = 0;
    let isChecked = false;

    // 로그인 상태 확인 함수
    const checkLogin = async () => {
      const accessToken = localStorage.getItem("accessToken");
      if (!accessToken) {
        // 토큰 없으면 로그인으로
        navigate("/login", { replace: true });
        return false;
      }
      try {
        await getMe(accessToken);
        // 정상 응답이면 로그인 상태
        navigate("/feed", { replace: true });
        return true;
      } catch {
        // 토큰 만료/오류 시 로그인으로
        navigate("/login", { replace: true });
        return false;
      }
    };

    // splash 진행 + 로그인 체크
    const intervalId = window.setInterval(() => {
      currentStep += 1;
      const nextProgress = Math.min(currentStep, SPLASH_STEPS);
      setProgress(nextProgress);

      // splash 끝날 때 로그인 체크 (한 번만)
      if (currentStep >= SPLASH_STEPS && !isChecked) {
        window.clearInterval(intervalId);
        isChecked = true;
        setTimeout(() => {
          checkLogin();
        }, 300);
      }
    }, STEP_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [navigate]);

  return <SplashScreen progress={progress} />;
}

export default SplashPage;
