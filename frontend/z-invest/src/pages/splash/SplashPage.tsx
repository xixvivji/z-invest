import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // 경로 이동을 위한 훅 임포트
import { SplashScreen } from "@/widgets/Splash/splash-screen";

const SPLASH_DURATION_MS = 5000;
const SPLASH_STEPS = 100;
const STEP_INTERVAL_MS = SPLASH_DURATION_MS / SPLASH_STEPS;

export function SplashPage() {
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate(); // navigate 함수 초기화

  useEffect(() => {
    let currentStep = 0;

    const intervalId = window.setInterval(() => {
      currentStep += 1;
      const nextProgress = Math.min(currentStep, SPLASH_STEPS);
      setProgress(nextProgress);

      // 1. 시간이 다 지났을 때 (progress가 100이 되었을 때)
      if (currentStep >= SPLASH_STEPS) {
        window.clearInterval(intervalId);

        // 2. /feed 페이지로 이동
        // 약간의 지연(예: 300ms)을 주면 사용자가 100% 완료된 상태를 인지하기 더 좋습니다.
        // setTimeout(() => {
        //   navigate("/feed");
        // }, 300);
      }
    }, STEP_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [navigate]); // 의존성 배열에 navigate 추가

  return <SplashScreen progress={progress} />;
}

export default SplashPage;
