import { useEffect, useState } from "react";

import { SplashScreen } from "@/widgets/splash-screen";

const SPLASH_DURATION_MS = 5000;
const SPLASH_STEPS = 100;
const STEP_INTERVAL_MS = SPLASH_DURATION_MS / SPLASH_STEPS;

export function SplashPage() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let currentStep = 0;

    const intervalId = window.setInterval(() => {
      currentStep += 1;
      setProgress(Math.min(currentStep, SPLASH_STEPS));

      if (currentStep >= SPLASH_STEPS) {
        window.clearInterval(intervalId);
      }
    }, STEP_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  return <SplashScreen progress={progress} />;
}

export default SplashPage;
