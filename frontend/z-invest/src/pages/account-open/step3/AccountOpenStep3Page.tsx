import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { AccountOpenHeroCard } from "@/widgets/account-open";
import XIcon from "@/shared/assets/icons/X.svg";
import {
  createAccountOpen,
  getAccountOpenResponseMessage,
  isAccountOpenSuccess,
} from "@/shared/api/account-open";

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
      <path
        d="M4 16.5V20H7.5L17.8 9.7L14.3 6.2L4 16.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M13 7.5L16.5 11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
      <rect
        x="5"
        y="11"
        width="14"
        height="10"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M8 11V8.5C8 6.6 9.6 5 11.5 5H12.5C14.4 5 16 6.6 16 8.5V11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="16" r="1.2" fill="currentColor" />
    </svg>
  );
}

function CheckCircle({ checked }: { checked: boolean }) {
  return (
    <span
      className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
        checked
          ? "border-secondary-2 bg-secondary-2 text-white"
          : "border-[#c8cfdd] text-[#c8cfdd]"
      }`}
    >
      <span className="text-[12px] font-bold">✓</span>
    </span>
  );
}

type ModalType = "nickname" | "password" | null;
type PasswordStage = "create" | "confirm";
const PASSWORD_LENGTH = 4;
const KEYPAD_DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

const AccountOpenStep3Page = () => {
  const navigate = useNavigate();
  const [modalType, setModalType] = useState<ModalType>(null);
  const [nickname, setNickname] = useState("");
  const [nicknameDraft, setNicknameDraft] = useState("");
  const [password, setPassword] = useState("");
  const [passwordDraft, setPasswordDraft] = useState("");
  const [firstPasswordDraft, setFirstPasswordDraft] = useState("");
  const [passwordStage, setPasswordStage] = useState<PasswordStage>("create");
  const [passwordError, setPasswordError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openNicknameModal = () => {
    setNicknameDraft(nickname);
    setModalType("nickname");
  };

  const openPasswordModal = () => {
    setPasswordDraft("");
    setFirstPasswordDraft("");
    setPasswordStage("create");
    setPasswordError("");
    setModalType("password");
  };

  const closeModal = () => {
    setModalType(null);
    setPasswordDraft("");
    setFirstPasswordDraft("");
    setPasswordStage("create");
    setPasswordError("");
  };

  const saveNickname = () => {
    const next = nicknameDraft.trim();
    if (!next) return;
    setNickname(next);
    closeModal();
  };

  const appendPasswordDigit = (digit: string) => {
    setPasswordDraft((prev) => {
      if (prev.length >= PASSWORD_LENGTH) return prev;
      return `${prev}${digit}`;
    });
    setPasswordError("");
  };

  const removePasswordDigit = () => {
    setPasswordDraft((prev) => prev.slice(0, -1));
    setPasswordError("");
  };

  const handlePasswordSubmit = () => {
    if (passwordDraft.length !== PASSWORD_LENGTH) return;

    if (passwordStage === "create") {
      setFirstPasswordDraft(passwordDraft);
      setPasswordDraft("");
      setPasswordStage("confirm");
      return;
    }

    if (passwordDraft !== firstPasswordDraft) {
      setPasswordError("비밀번호가 일치하지 않아요. 다시 입력해 주세요.");
      setFirstPasswordDraft("");
      setPasswordDraft("");
      setPasswordStage("create");
      return;
    }

    setPassword(passwordDraft);
    closeModal();
  };

  const canGoNext = nickname.trim().length > 0 && password.length === 4;

  const handleAccountOpen = async () => {
    if (!canGoNext || isSubmitting) {
      return;
    }

    setSubmitError("");
    setIsSubmitting(true);

    try {
      const response = await createAccountOpen({
        accountName: nickname.trim(),
        accountPin: password,
      });

      if (!isAccountOpenSuccess(response)) {
        throw new Error(
          getAccountOpenResponseMessage(response) ?? "Failed to open account.",
        );
      }

      navigate("/account-open/complete", {
        state: {
          nickname: nickname.trim(),
        },
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to open account.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="h-[100dvh] overflow-hidden bg-white">
      <Header
        title="계좌 개설"
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
      />

      <main className="mx-auto flex h-[100dvh] w-full max-w-[360px] flex-col box-border overflow-hidden px-4 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] pt-20">
        <div className="mb-6 grid grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <span
              key={index}
              className={`h-2 rounded-full ${index <= 2 ? "bg-secondary" : "bg-[#d4d8e1]"}`}
            />
          ))}
        </div>

        <AccountOpenHeroCard
          title={
            <>
              계좌 정보를
              <br />
              입력해 주세요.
            </>
          }
        />

        <section className="border-t border-[#e7eaf0] pt-3">
          <div className="space-y-3">
            <button
              type="button"
              onClick={openNicknameModal}
              className="flex w-full items-center gap-3 rounded-[22px] bg-gray-50 px-4 py-4 text-left"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-2/15 text-secondary">
                <PencilIcon />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-bold text-[#1f2335]">
                  계좌 별명
                </p>
                <p className="mt-1 text-[13px] font-medium text-[#6f7890]">
                  {nickname || "설정 필요"}
                </p>
              </div>
              <CheckCircle checked={nickname.trim().length > 0} />
            </button>

            <button
              type="button"
              onClick={openPasswordModal}
              className="flex w-full items-center gap-3 rounded-[22px] bg-gray-50 px-4 py-4 text-left"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary-2/15 text-secondary">
                <LockIcon />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-bold text-[#1f2335]">
                  계좌 비밀번호
                </p>
                <p className="mt-1 text-[13px] font-medium text-[#6f7890]">
                  {password.length === 4 ? "****" : "설정 필요"}
                </p>
              </div>
              <CheckCircle checked={password.length === 4} />
            </button>
          </div>

          <div className="mt-3 border-b border-[#e7eaf0]" />
        </section>

        <div className="mt-auto pt-8">
          {submitError ? (
            <p className="mb-3 text-center text-[12px] text-red-500">
              {submitError}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => void handleAccountOpen()}
            disabled={!canGoNext || isSubmitting}
            className="h-[58px] w-full rounded-full bg-secondary text-[18px] font-bold text-white shadow-[0_10px_16px_rgba(130,154,233,0.28)] disabled:bg-secondary/40"
          >
            다음
          </button>
        </div>
      </main>

      {modalType && (
        <div className="fixed inset-0 z-[220] flex items-end justify-center">
          <button
            type="button"
            onClick={closeModal}
            className="absolute inset-0 bg-black/40"
            aria-label="모달 닫기"
          />

          <section className="relative w-full max-w-[420px] rounded-t-[26px] bg-white px-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] pt-5 shadow-[0_-14px_30px_rgba(16,21,36,0.18)]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[17px] font-bold text-[#1f2335]">
                {modalType === "nickname" ? "계좌 별명 설정" : ""}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="flex h-8 w-8 items-center justify-center"
                aria-label="닫기"
              >
                <img src={XIcon} alt="close" className="h-4 w-4" />
              </button>
            </div>

            {modalType === "nickname" ? (
              <div>
                <input
                  type="text"
                  value={nicknameDraft}
                  maxLength={10}
                  onChange={(event) => setNicknameDraft(event.target.value)}
                  placeholder="계좌 별명을 입력하세요"
                  className="h-12 w-full rounded-xl border border-[#d9dee8] bg-[#f7f8fb] px-4 text-[14px] text-[#1f2335] outline-none focus:border-secondary-2"
                />
                <p className="mt-2 text-[12px] text-[#8a93a8]">
                  최대 10자까지 입력 가능합니다.
                </p>

                <button
                  type="button"
                  onClick={saveNickname}
                  disabled={!nicknameDraft.trim()}
                  className="mt-5 h-12 w-full rounded-full bg-secondary text-[16px] font-bold text-white disabled:bg-secondary/40"
                >
                  저장
                </button>
              </div>
            ) : (
              <div className="pb-2">
                <h4 className="text-center text-[20px] font-bold text-[#1f2335]">
                  계좌 비밀번호 입력
                </h4>
                <p className="mt-2 text-center text-[13px] text-[#8a93a8]">
                  {passwordStage === "create"
                    ? "숫자 4자리를 입력해 주세요."
                    : "비밀번호 확인을 위해 한 번 더 입력해 주세요"}
                </p>

                <div className="mt-5 flex justify-center gap-4">
                  {Array.from({ length: PASSWORD_LENGTH }).map((_, index) => (
                    <span
                      key={index}
                      className={`h-4 w-4 rounded-full ${
                        index < passwordDraft.length
                          ? "bg-secondary"
                          : "bg-secondary/20"
                      }`}
                    />
                  ))}
                </div>

                {passwordError ? (
                  <p className="mt-3 text-center text-[12px] text-red-500">
                    {passwordError}
                  </p>
                ) : (
                  <div className="mt-3 h-4" />
                )}

                <div className="mx-auto mt-5 grid max-w-[280px] grid-cols-3 gap-y-2">
                  {KEYPAD_DIGITS.map((digit) => (
                    <button
                      key={digit}
                      type="button"
                      onClick={() => appendPasswordDigit(digit)}
                      className="flex items-center justify-center rounded-2xl py-3 text-[28px] font-medium text-[#1f2335] active:scale-95"
                    >
                      {digit}
                    </button>
                  ))}

                  <div className="flex items-center justify-center py-3" />

                  <button
                    type="button"
                    onClick={() => appendPasswordDigit("0")}
                    className="flex items-center justify-center rounded-2xl py-3 text-[28px] font-medium text-[#1f2335] active:scale-95"
                  >
                    0
                  </button>

                  <button
                    type="button"
                    onClick={removePasswordDigit}
                    className="flex items-center justify-center rounded-2xl py-3 text-[#5f667a] active:scale-95"
                    aria-label="삭제"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-7 w-7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 5H8l-5 7 5 7h13a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z" />
                      <path d="m10 9 5 6" />
                      <path d="m15 9-5 6" />
                    </svg>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handlePasswordSubmit}
                  disabled={passwordDraft.length !== PASSWORD_LENGTH}
                  className="mt-4 h-12 w-full rounded-full bg-secondary text-[16px] font-bold text-white disabled:bg-secondary/40"
                >
                  {passwordStage === "create" ? "다음" : "확인"}
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

export default AccountOpenStep3Page;
