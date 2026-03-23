import { useEffect, useState } from "react";
import { getFaqList } from "@/shared/api/faq";
import { Header } from "@/widgets/header/Header";

type Faq = {
  id: number;
  question: string;
  answer: string;
};

export default function FaqPage() {
  const [faqList, setFaqList] = useState<Faq[]>([]);
  const [openId, setOpenId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  // 📌 FAQ 불러오기
  useEffect(() => {
    const fetchFaq = async () => {
      try {
        const data = await getFaqList();
        setFaqList(data);
      } catch (e) {
        console.error(e);
        alert("FAQ 불러오기 실패");
      }
    };

    fetchFaq();
  }, []);

  // 📌 아코디언 토글
  const toggleFaq = (id: number) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  // 📌 검색 필터
  const filteredFaq = faqList.filter((faq) =>
    faq.question.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-white">
      {/* 상단 헤더 */}
      <Header title="FAQ" showBackButton />

      {/* 검색창 */}
      <div className="p-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="무엇이 궁금하신가요?"
          className="w-full border-b outline-none pb-1 text-gray-700"
        />
      </div>

      {/* 타이틀 */}
      <div className="p-4">
        <h2 className="text-lg font-bold">자주 묻는 질문</h2>
      </div>

      {/* FAQ 리스트 */}
      <div className="px-4 flex flex-col gap-4">
        {filteredFaq.map((faq) => (
          <div
            key={faq.id}
            className="border-b pb-3 cursor-pointer"
            onClick={() => toggleFaq(faq.id)}
          >
            {/* 질문 */}
            <div className="text-gray-800 font-medium">{faq.question}</div>

            {/* 답변 (열렸을 때만) */}
            {openId === faq.id && (
              <div className="mt-2 text-sm text-gray-500 leading-relaxed">
                {faq.answer}
              </div>
            )}
          </div>
        ))}

        {/* 데이터 없을 때 */}
        {filteredFaq.length === 0 && (
          <div className="text-center text-gray-400 py-10">
            검색 결과가 없습니다.
          </div>
        )}
      </div>
    </div>
  );
}
