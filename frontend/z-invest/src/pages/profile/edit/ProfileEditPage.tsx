import { useEffect, useRef, useState } from "react";

const INTRO_LIMIT = 50;

const ProfileEditPage = () => {
  const [nickname, setNickname] = useState("");
  const [intro, setIntro] = useState("");
  const [isProfilePublic, setIsProfilePublic] = useState(true);
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const profileImageInputRef = useRef<HTMLInputElement>(null);

  const introCount = intro.length;

  useEffect(() => {
    return () => {
      if (profileImageUrl) {
        URL.revokeObjectURL(profileImageUrl);
      }
    };
  }, [profileImageUrl]);

  const openProfileImagePicker = () => {
    profileImageInputRef.current?.click();
  };

  const handleProfileImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (profileImageUrl) {
      URL.revokeObjectURL(profileImageUrl);
    }

    const nextImageUrl = URL.createObjectURL(file);
    setProfileImageUrl(nextImageUrl);
    event.target.value = "";
  };

  return (
    <section className="min-h-[calc(100vh-68px)] bg-white pb-8">
      <div className="px-6 pt-6">
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <button
              type="button"
              onClick={openProfileImagePicker}
              className="relative rounded-full focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2"
              aria-label="프로필 사진 변경"
            >
              {profileImageUrl ? (
                <img
                  src={profileImageUrl}
                  alt="선택한 프로필 사진"
                  className="h-24 w-24 rounded-full object-cover shadow-lg"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[linear-gradient(135deg,#7D7BEF_0%,#A3D46F_100%)] text-2xl font-extrabold text-white shadow-lg">
                  <div className="h-10 w-10 rounded-full border-[4px] border-white/70" />
                </div>
              )}
              <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-[16px] text-white shadow-md">
                +
              </span>
            </button>
            <input
              ref={profileImageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleProfileImageChange}
            />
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
              placeholder="닉네임을 입력하세요"
              className="h-14 w-full rounded-2xl border-none bg-slate-100 px-4 text-base font-semibold text-slate-900 outline-none ring-2 ring-transparent transition focus:ring-secondary"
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
              placeholder="소개를 입력하세요"
              className="w-full resize-none rounded-2xl border-none bg-slate-100 p-4 text-base font-semibold text-slate-900 outline-none ring-2 ring-transparent transition focus:ring-secondary"
            />
          </label>

          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">
              프로필 공개
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={isProfilePublic}
              aria-label="프로필 공개 설정"
              onClick={() => setIsProfilePublic((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isProfilePublic ? "bg-secondary" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  isProfilePublic ? "translate-x-5" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <button
            type="button"
            className="mt-2 h-14 w-full rounded-2xl bg-secondary text-base font-semibold text-white shadow-[0_8px_18px_rgba(99,89,197,0.35)]"
          >
            저장하기
          </button>
        </div>
      </div>
    </section>
  );
};

export default ProfileEditPage;
