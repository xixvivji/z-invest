import { useState } from "react";

const INTRO_LIMIT = 50;

const ProfileEditPage = () => {
  const [nickname, setNickname] = useState("투자왕김제니");
  const [intro, setIntro] = useState("미래를 준비하는 Z세대 투자자입니다.");

  const introCount = intro.length;

  return (
    <section className="min-h-[calc(100vh-68px)] bg-slate-50 pb-8">
      <div className="px-6 pt-6">
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[linear-gradient(135deg,#7D7BEF_0%,#A3D46F_100%)] text-2xl font-extrabold text-white shadow-lg">
              K
            </div>
            <button
              type="button"
              className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white shadow-md"
              aria-label="프로필 사진 변경"
            >
              <span className="text-[16px]">+</span>
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">
              닉네임
            </span>
            <input
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              maxLength={20}
              className="h-14 w-full rounded-2xl border-none bg-slate-100 px-4 text-base font-semibold text-slate-900 outline-none ring-2 ring-transparent transition focus:ring-blue-200"
            />
          </label>

          <label className="block">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">소개</span>
              <span className="text-xs font-medium text-slate-400">
                {introCount}/{INTRO_LIMIT}
              </span>
            </div>
            <textarea
              value={intro}
              onChange={(event) =>
                setIntro(event.target.value.slice(0, INTRO_LIMIT))
              }
              rows={4}
              className="w-full resize-none rounded-2xl border-none bg-slate-100 p-4 text-base font-semibold text-slate-900 outline-none ring-2 ring-transparent transition focus:ring-blue-200"
            />
          </label>

          <button
            type="button"
            className="mt-2 h-14 w-full rounded-2xl bg-blue-600 text-base font-semibold text-white shadow-[0_8px_18px_rgba(99,89,197,0.35)]"
          >
            저장하기
          </button>
        </div>
      </div>
    </section>
  );
};

export default ProfileEditPage;
