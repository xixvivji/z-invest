import { Header, getIconStyle } from "@/widgets/header/Header";

const UserProfilePage = () => {
  return (
    <>
      <Header borderColor="border-transparent" />

      <main className="p-4">
        <h1 className="text-xl font-bold text-gray-900">계좌개설</h1>
      </main>
    </>
  );
};

export default UserProfilePage;
