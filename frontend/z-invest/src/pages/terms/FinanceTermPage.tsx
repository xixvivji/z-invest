import { useNavigate, useLocation } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { useState } from "react";

type LocationState = {
  agreeId?: string;
};

export default function FinanceTermPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [checked, setChecked] = useState(false);

  const state = location.state as LocationState;

  const handleAgree = () => {
    if (!checked) return;

    navigate("/account-open/step2", {
      state: { agreeId: state?.agreeId },
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <Header title="금융거래정보 제공 동의" showBackButton />
      <div
        className="pt-14 pb-32 px-5 text-sm leading-relaxed whitespace-pre-wrap break-words overflow-y-auto max-w-[600px] mx-auto"
        style={{ height: "calc(100vh - 56px - 96px)" }}
      >
        <h2 className="font-bold mb-4">금융거래정보 제공 동의</h2>
        <p className="mb-4">
          본인은 금융서비스 제공을 위하여 아래와 같이 본인의 금융거래정보를
          제공하는 것에 동의합니다.
        </p>
        <p className="font-semibold mt-4 mb-2">1. 제공 항목</p>
        <p className="mb-3">
          계좌정보, 거래내역, 잔액정보, 입출금 내역 등 금융거래 관련 정보
        </p>
        <p className="font-semibold mt-4 mb-2">2. 이용 목적</p>
        <p className="mb-3">
          계좌 개설, 금융 서비스 제공, 고객 확인 및 본인 인증
        </p>
        <p className="font-semibold mt-4 mb-2">3. 보유 및 이용 기간</p>
        <p className="mb-3">
          관련 법령에 따른 보관 기간 동안 또는 서비스 이용 종료 시까지
        </p>
        <p className="font-semibold mt-4 mb-2">4. 동의 거부 권리</p>
        <p>
          이용자는 본 동의를 거부할 수 있으며, 이 경우 서비스 이용이 제한될 수
          있습니다.
        </p>
      </div>
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 z-50 max-w-[600px] mx-auto">
        <label className="flex gap-2 mb-4">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
          />
          동의합니다
        </label>
        <button
          disabled={!checked}
          onClick={handleAgree}
          className="w-full py-3 bg-primary text-white rounded-lg disabled:bg-gray-300"
        >
          동의하고 돌아가기
        </button>
      </div>
    </div>
  );
}
