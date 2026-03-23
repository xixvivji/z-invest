import { useEffect, useState } from "react";
import { getFaqList, createFaq, updateFaq, deleteFaq } from "@/shared/api/faq";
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

  // 👉 관리자 여부
  const isAdmin = !!localStorage.getItem("accessToken");

  // 📌 FAQ 불러오기
  const fetchFaq = async () => {
    try {
      const data = await getFaqList();
      setFaqList(data);
    } catch (e) {
      console.error(e);
      alert("FAQ 불러오기 실패");
    }
  };

  useEffect(() => {
    (async () => {
      await fetchFaq();
    })();
  }, []);

  // 📌 아코디언 토글
  const toggleFaq = (id: number) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  // 📌 검색 필터
  const filteredFaq = faqList.filter((faq) =>
    faq.question.toLowerCase().includes(search.toLowerCase()),
  );

  // =========================
  // 🔥 관리자 기능
  // =========================

  // 📌 등록
  const handleCreate = async () => {
    const question = prompt("질문을 입력하세요");
    if (!question) return;

    const answer = prompt("답변을 입력하세요");
    if (!answer) return;

    try {
      await createFaq({ question, answer });
      fetchFaq();
    } catch {
      alert("등록 실패");
    }
  };

  // 📌 수정
  const handleUpdate = async (faq: Faq) => {
    const question = prompt("질문 수정", faq.question);
    if (!question) return;

    const answer = prompt("답변 수정", faq.answer);
    if (!answer) return;

    try {
      await updateFaq(faq.id, { question, answer });
      fetchFaq();
    } catch {
      alert("수정 실패");
    }
  };

  // 📌 삭제
  const handleDelete = async (id: number) => {
    if (!confirm("삭제하시겠습니까?")) return;

    try {
      await deleteFaq(id);
      fetchFaq();
    } catch {
      alert("삭제 실패");
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* 헤더 */}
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
      <div className="px-4 pb-2 flex justify-between items-center">
        <h2 className="text-lg font-bold">자주 묻는 질문</h2>

        {/* 관리자 등록 버튼 */}
        {isAdmin && (
          <button
            onClick={handleCreate}
            className="text-sm bg-primary text-white px-3 py-1 rounded"
          >
            + 등록
          </button>
        )}
      </div>

      {/* FAQ 리스트 */}
      <div className="px-4 flex flex-col gap-4">
        {filteredFaq.map((faq) => (
          <div key={faq.id} className="border-b pb-3">
            {/* 질문 */}
            <div
              className="text-gray-800 font-medium cursor-pointer"
              onClick={() => toggleFaq(faq.id)}
            >
              {faq.question}
            </div>

            {/* 답변 */}
            {openId === faq.id && (
              <div className="mt-2 text-sm text-gray-500 leading-relaxed">
                {faq.answer}

                {/* 관리자 버튼 */}
                {isAdmin && (
                  <div className="flex gap-3 mt-2">
                    <button
                      onClick={() => handleUpdate(faq)}
                      className="text-blue-500 text-xs"
                    >
                      수정
                    </button>
                    <button
                      onClick={() => handleDelete(faq.id)}
                      className="text-red-500 text-xs"
                    >
                      삭제
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {/* 빈 상태 */}
        {filteredFaq.length === 0 && (
          <div className="text-center text-gray-400 py-10">
            검색 결과가 없습니다.
          </div>
        )}
      </div>
    </div>
  );
}
