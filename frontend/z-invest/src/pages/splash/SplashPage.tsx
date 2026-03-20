import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMe } from "@/shared/api/auth";
import {
  DEFAULT_POST_LOGIN_PATH,
  getPostLoginRedirectPath,
} from "@/shared/lib/auth/getPostLoginRedirectPath";
import { SplashScreen } from "@/widgets/Splash/splash-screen";

const SPLASH_DURATION_MS = 1000; // 1초
const SPLASH_STEPS = 100;
const STEP_INTERVAL_MS = SPLASH_DURATION_MS / SPLASH_STEPS;

export function SplashPage() {
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let currentStep = 0;
    let isChecked = false;

    const checkLogin = async () => {
      const accessToken = localStorage.getItem("accessToken");

      if (!accessToken) {
        navigate("/login", { replace: true });
        return false;
      }

      try {
        await getMe(accessToken);

        try {
          const nextPath = await getPostLoginRedirectPath();
          navigate(nextPath, { replace: true });
        } catch {
          navigate(DEFAULT_POST_LOGIN_PATH, { replace: true });
        }

        return true;
      } catch {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        navigate("/login", { replace: true });
        return false;
      }
    };

    const intervalId = window.setInterval(() => {
      currentStep += 1;
      const nextProgress = Math.min(currentStep, SPLASH_STEPS);
      setProgress(nextProgress);

      if (currentStep >= SPLASH_STEPS && !isChecked) {
        window.clearInterval(intervalId);
        isChecked = true;

        setTimeout(() => {
          void checkLogin();
        }, 500); // 0.5초
      }
    }, STEP_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [navigate]);

  return <SplashScreen progress={progress} />;
}

export default SplashPage;
