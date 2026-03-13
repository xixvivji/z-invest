import { useNavigate } from "react-router-dom";

const AccountOpenCompletePage = () => {
  const navigate = useNavigate();

  return (
    <main className="min-h-[100dvh] bg-[#f8f8fa] px-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] pt-40">
      <section className="mx-auto flex w-full max-w-[360px] flex-col items-center">
        <img
          src="/images/Logo-success.png"
          alt="Z맘대로 로고"
          className="h-[110px] w-[110px] object-contain"
        />

        <h1 className="mt-6 text-[24px] font-extrabold tracking-[-0.03em] text-secondary">
          계좌 개설 완료!
        </h1>

        <p className="mt-1 text-center text-[13px] font-medium tracking-[-0.01em] text-[#5c657a]">
          김투자님의 계좌 개설이 성공적으로 끝났어요.
        </p>

        <div className="mt-7 w-full rounded-[22px] bg-[#eef5ea] px-5 py-5">
          <div className="flex items-center justify-between">
            <span className="text-[16px] font-semibold text-[#697287]">
              이름
            </span>
            <span className="text-[17px] font-bold text-[#697287]">김투자</span>
          </div>

          <div className="my-4 border-t border-secondary/50" />

          <div className="flex items-center justify-between">
            <span className="text-[16px] font-semibold text-[#697287]">
              휴대폰 번호
            </span>
            <span className="text-[17px] font-bold text-[#697287]">
              010-****-5678
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/investment-test")}
          className="mt-8 h-[58px] w-full rounded-[18px] bg-secondary text-[18px] font-bold text-white shadow-[0_10px_16px_rgba(130,154,233,0.28)]"
        >
          확인
        </button>
      </section>
    </main>
  );
};

export default AccountOpenCompletePage;
