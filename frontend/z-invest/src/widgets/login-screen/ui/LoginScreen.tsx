import { Button } from "@/shared/ui/button/Button";
import { getSsafyLoginUrl, parseAuthCallbackHash } from "@/shared/api/auth";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  DEFAULT_POST_LOGIN_PATH,
  getPostLoginRedirectPath,
} from "@/shared/lib/auth/getPostLoginRedirectPath";

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

export const LoginScreen = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  // OAuth 콜백 해시 처리
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.includes("access_token=")) return;

    const { accessToken, refreshToken } = parseAuthCallbackHash(hash);
    if (!accessToken) {
      setTimeout(() => {
        setError("로그인 인증에 실패했습니다. 다시 시도해 주세요.");
      }, 0);
      return;
    }

    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);

    window.history.replaceState({}, "", "/login");

    const redirectAfterLogin = async () => {
      try {
        const nextPath = await getPostLoginRedirectPath();
        navigate(nextPath, { replace: true });
      } catch {
        setTimeout(() => {
          setError("로그인 후 이동에 실패했습니다. 메인으로 이동합니다.");
        }, 0);
        navigate(DEFAULT_POST_LOGIN_PATH, { replace: true });
      }
    };

    void redirectAfterLogin();
  }, [navigate]);

  // SSAFY 로그인 버튼 클릭 핸들러
  const handleLogin = useCallback(async () => {
    setError(null);
    try {
      const url = await getSsafyLoginUrl();
      window.location.href = url;
    } catch {
      setError("로그인 URL을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.");
    }
  }, []);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[rgb(255,255,255)] text-slate-900">
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[420px] flex-col justify-center px-8 py-16 text-left">
        <header className="flex items-center gap-3">
          <h1 className="bg-[linear-gradient(90deg,#7C7FD8_0%,#8D90CB_42%,#9DB8A1_72%,#A8D77E_100%)] bg-clip-text text-3xl font-bold tracking-[-0.03em] text-transparent">
            Z맘대로
          </h1>
        </header>

        <section className="mt-5 flex flex-col items-start text-left">
          <h1
            className="max-w-[320px] font-normal tracking-[-0.06em] text-[#020202] text-left"
            style={{
              fontSize: "clamp(28px, 6vw, 42px)",
              lineHeight: 1.25,
              wordBreak: "keep-all",
            }}
          >
            당신의 투자를
            <br />
            <span className="text-primary font-semibold">가장 감각적으로</span>
          </h1>

          <p className="mt-6 max-w-[320px] text-left text-[1rem] font-normal leading-[1.65] tracking-[-0.03em] text-[#A7AFBF]">
            Z세대를 위한 새로운 투자 플랫폼,
            <br />
            지금 바로 시작해보세요.
          </p>
          {error && <div className="mt-4 text-red-500 text-sm">{error}</div>}
        </section>

        <footer className="mt-7 w-full text-left">
          <Button
            type="button"
            width="full"
            className="login-cta h-12 rounded-xl px-5 text-sm font-semibold text-white"
            onClick={handleLogin}
          >
            SSAFY로 시작하기
          </Button>
        </footer>
      </div>

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-[10rem] -top-[10rem] h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(circle,rgba(125,123,239,0.18)_0%,rgba(141,144,203,0.10)_36%,rgba(255,255,255,0)_74%)]" />
        <div className="absolute bottom-[-16rem] right-[-8rem] h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(185,209,166,0.34)_0%,rgba(255,255,255,0)_68%)]" />
      </div>
    </main>
  );
};
