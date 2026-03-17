import { Header } from "@/widgets/header/Header";
import { getIconStyle } from "@/widgets/header/getIconStyle";

const StockSellPage = () => {
  return (
    <>
      {/* 상단바 설정 */}
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title={
          <div className="flex flex-col items-center">
            <span className="text-[17px] font-bold text-gray-900 leading-tight">
              삼성전자
            </span>
            <span className="text-[11px] text-gray-500 font-medium">
              KOSPI · 005930
            </span>
          </div>
        }
        rightContent={
          <button
            onClick={() => console.log("검색 클릭")}
            className="w-10 h-10 flex items-center justify-end text-gray-800 active:opacity-50"
          >
            <span
              className="bg-current"
              style={getIconStyle("/icons/header/heart.svg")}
            />
          </button>
        }
      />

      <main className="p-4">
        <h1 className="text-xl font-bold">매도</h1>
      </main>
    </>
  );
};

export default StockSellPage;
