import { useEffect, useState } from "react";
import { getFaqList, createFaq, updateFaq, deleteFaq } from "@/shared/api/faq";
import { Header } from "@/widgets/header/Header";
import { motion, AnimatePresence } from "framer-motion";

type Faq = {
  id: number;
  question: string;
  answer: string;
};

export default function FaqPage() {
  const [faqList, setFaqList] = useState<Faq[]>([]);
  const [openId, setOpenId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  // ✅ 관리자 여부 (핵심)
  const isAdmin = localStorage.getItem("role") === "ADMIN";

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
    const fetchData = async () => {
      await fetchFaq();
    };
    fetchData();
  }, []);

  // 📌 토글
  const toggleFaq = (id: number) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  // 📌 검색
  const filteredFaq = faqList.filter((faq) =>
    faq.question.toLowerCase().includes(search.toLowerCase()),
  );

  // =========================
  // 🔥 관리자 기능 (프론트 차단 포함)
  // =========================

  const handleCreate = async () => {
    if (!isAdmin) {
      alert("관리자만 가능합니다");
      return;
    }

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

  const handleUpdate = async (faq: Faq) => {
    if (!isAdmin) {
      alert("관리자만 가능합니다");
      return;
    }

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

  const handleDelete = async (id: number) => {
    if (!isAdmin) {
      alert("관리자만 가능합니다");
      return;
    }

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
      <Header title="FAQ" showBackButton />

      {/* 검색 */}
      <div className="m-3 p-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="무엇이 궁금하신가요?"
          className="w-full border-b outline-none pb-2 text-gray-700"
        />
      </div>

      {/* 타이틀 */}
      <div className="m-3 px-4 pb-4 flex justify-between items-center">
        <h2 className="text-xl font-bold">자주 묻는 질문</h2>

        {isAdmin && (
          <button
            onClick={handleCreate}
            className="text-sm bg-primary text-white px-3 py-1.5 rounded-lg"
          >
            + 등록
          </button>
        )}
      </div>

      {/* 리스트 */}
      <div className="m-3 px-4 flex flex-col gap-3">
        {filteredFaq.map((faq) => {
          const isOpen = openId === faq.id;

          return (
            <div
              key={faq.id}
              className="bg-primary/5 rounded-xl shadow-sm overflow-hidden"
            >
              {/* 질문 */}
              <div
                className="flex justify-between items-center p-4 cursor-pointer"
                onClick={() => toggleFaq(faq.id)}
              >
                <span className="text-gray-800 font-medium">
                  {faq.question}
                </span>

                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-primary"
                >
                  ▼
                </motion.span>
              </div>

              {/* 답변 */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 text-sm text-gray-500 break-words whitespace-pre-wrap">
                      {faq.answer}

                      {isAdmin && (
                        <div className="flex gap-3 mt-3">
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
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
