import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { AccountOpenHeroCard } from "@/widgets/account-open";
import SafeIcon from "@/shared/assets/icons/safe.svg";

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
      <circle cx="12" cy="8" r="3.2" stroke="currentColor" strokeWidth="2" />
      <path
        d="M5.5 18C6.6 15.7 8.9 14.3 12 14.3C15.1 14.3 17.4 15.7 18.5 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TermsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
      <rect
        x="6"
        y="4"
        width="12"
        height="16"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M9 9H15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M9 13H15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M9 17H13"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IdCardIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
      <rect
        x="3"
        y="6"
        width="18"
        height="12"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="9" cy="12" r="1.8" stroke="currentColor" strokeWidth="2" />
      <path
        d="M13 10H18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M13 14H17"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const AccountOpenStep1Page = () => {
  const navigate = useNavigate();
  const [allAgreed, setAllAgreed] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  return (
    <div className="h-[100dvh] overflow-hidden bg-white">
      <Header
        title="계좌 개설"
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
      />

      <main className="mx-auto flex h-[100dvh] w-full max-w-[360px] flex-col box-border overflow-hidden px-4 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] pt-20">
        <div className="mb-8 grid grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <span
              key={index}
              className={`h-2 rounded-full ${index === 0 ? "bg-secondary" : "bg-[#d4d8e1]"}`}
            />
          ))}
        </div>

        <AccountOpenHeroCard
          title={
            <>
              비대면으로 5분 만에
              <br />
              계좌 개설
            </>
          }
          description="Z맘대로와 함께 쉽고 빠른 투자를 시작하세요."
        />

        <section className="space-y-3">
          <article className="flex items-center gap-3 rounded-[22px] bg-gray-50 px-4 py-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-2/15 text-secondary">
              <UserIcon />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold text-[#1f2335]">
                1. 본인 인증
              </p>
              <p className="mt-1 text-[13px] font-medium text-[#6f7890]">
                휴대폰 본인 인증이 필요합니다
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsVerified((prev) => !prev)}
              aria-label="본인 인증 체크"
              className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
                isVerified
                  ? "border-secondary-2 bg-secondary-2 text-white"
                  : "border-[#c8cfdd] text-[#c8cfdd]"
              }`}
            >
              <span className="text-[12px] font-bold">✓</span>
            </button>
          </article>

          <article className="flex items-center gap-3 rounded-[22px] bg-gray-50 px-4 py-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-2/15 text-secondary">
              <TermsIcon />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold text-[#1f2335]">
                2. 약관 동의
              </p>
              <p className="mt-1 text-[13px] font-medium text-[#6f7890]">
                필수 및 선택 약관 확인
              </p>
            </div>

            <div className="flex flex-col items-center gap-1">
              <span className="text-[12px] font-semibold text-[#7f879a]">
                전체 동의
              </span>
              <button
                type="button"
                onClick={() => setAllAgreed((prev) => !prev)}
                aria-label="전체 동의"
                className={`relative h-7 w-14 rounded-full transition-colors ${allAgreed ? "bg-secondary" : "bg-[#d2d7e2]"}`}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${allAgreed ? "left-8" : "left-1"}`}
                />
              </button>
            </div>
          </article>

          <article className="flex items-center gap-3 rounded-[22px] bg-gray-50 px-4 py-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-2/15 text-secondary">
              <IdCardIcon />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold text-[#1f2335]">
                3. 준비물 안내
              </p>
              <p className="mt-1 text-[13px] font-medium text-[#6f7890]">
                주민등록증 또는 운전면허증
              </p>
            </div>
          </article>
        </section>

        <div className="mt-auto pt-10">
          <div className="mb-4 flex items-center justify-center gap-2 text-[12px] font-medium text-[#9aa3b6]">
            <img src={SafeIcon} alt="safe" className="h-4 w-4" />
            <p>안전한 환경에서 진행됩니다</p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/account-open/step2")}
            className="h-[58px] w-full rounded-full bg-secondary text-[18px] font-bold text-white shadow-[0_10px_16px_rgba(130,154,233,0.28)]"
          >
            계좌 개설 시작하기 →
          </button>
        </div>
      </main>
    </div>
  );
};

export default AccountOpenStep1Page;
