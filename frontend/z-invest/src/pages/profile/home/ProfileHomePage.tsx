import { Header, getIconStyle } from "@/widgets/header/Header";

const ProfileHomePage = () => {
  return (
    <>
      {/* 상단바 설정 */}
      <Header
        showBackButton={false}
        rightContent={
          <button className="w-10 h-10 flex items-center justify-end text-gray-800 active:opacity-50">
            <span
              className="bg-current"
              style={getIconStyle("/icons/header/menu.svg")}
            />
          </button>
        }
      />

      <main className="p-4">
        <h1 className="text-xl font-bold">프로필홈</h1>
      </main>
    </>
  );
};

export default ProfileHomePage;
