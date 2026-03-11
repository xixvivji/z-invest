import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";

const RecentViewedPage = () => {
  return (
    <>
      {/* 상단바 설정 */}
      <Header
        title="최근조회"
        showBackButton={false}
        rightContent={
          <button
            onClick={() => console.log("검색 클릭")}
            className="w-10 h-10 flex items-center justify-end text-gray-800 active:opacity-50"
          >
            {/* Header에서 가져온 getIconStyle을 사용 (아이콘 크기는 Header에서 자동 조절됨) */}
            <span
              className="bg-current"
              style={getIconStyle("/icons/header/search.svg")}
            />
          </button>
        }
      />

      <main className="p-4">
        <h1 className="text-xl font-bold">RecentViewedPage</h1>
      </main>
    </>
  );
};
export default RecentViewedPage;
