import { Header } from "@/widgets/header/Header";

const InvestmentTestResultPage = () => {
  return (
    <>
      <Header title="나의 투자 페르소나" showBackButton={false} />
      <main className="px-4 pb-4 pt-[72px]">
        <h1 className="text-xl font-bold text-gray-900">나의 투자 페르소나</h1>
      </main>
    </>
  );
};

export default InvestmentTestResultPage;
