import { Header } from "@/widgets/header/Header";

const StockBuyPage = () => {
  return (
    <>
      <Header
        backgroundClass="bg-white/80 backdrop-blur-md supports-[backdrop-filter]:bg-white/65"
        title="매수"
      />

      <main className="p-4">
        <h1 className="text-xl font-bold">매수</h1>
      </main>
    </>
  );
};

export default StockBuyPage;
