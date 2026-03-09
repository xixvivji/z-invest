import { Header, getIconStyle } from "@/widgets/header/Header";

const FeedSearchPage = () => {
  return (
    <>
      <Header title="검색 결과" />

      <main className="p-4">
        <h1 className="text-xl font-bold text-gray-900">검색 결과</h1>
      </main>
    </>
  );
};

export default FeedSearchPage;
