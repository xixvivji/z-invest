import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { investmentApi } from "@/shared/api/investmentApi";

type Axis = "risk" | "longTerm" | "tech" | "dividend" | "market" | "social";

interface Option {
  id: number;
  title: string;
  description: string;
  score: number;
  tone: "blue" | "red";
  icon: string;
}

interface Question {
  id: number;
  axis: Axis;
  content: string;
  options: Option[];
}

const InvestmentTest1Page = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [scores, setScores] = useState<Record<Axis, number[]>>({
    risk: [],
    longTerm: [],
    tech: [],
    dividend: [],
    market: [],
    social: [],
  });

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const data = await investmentApi.getQuestions();
        if (Array.isArray(data)) {
          setQuestions(data);
        }
      } catch (error) {
        console.error("질문 로딩 실패", error);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-white font-['Manrope',sans-serif]">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-[#7D7BEF] border-t-transparent mx-auto"></div>
          <p className="text-slate-500 font-medium">질문을 불러오고 있습니다...</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-white p-6 text-center font-['Manrope',sans-serif]">
        <div>
          <p className="mb-6 text-slate-600 text-lg">등록된 테스트 문항이 없습니다.<br/>잠시 후 다시 시도해주세요.</p>
          <button 
            onClick={() => navigate("/profile")}
            className="rounded-full bg-[#7D7BEF] px-8 py-3 font-bold text-white shadow-lg"
          >
            돌아가기
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];

  // 안전장치: 현재 질문이나 옵션이 없는 경우 방지
  if (!currentQuestion || !currentQuestion.options) {
    return null;
  }

  const handleOptionClick = async (score: number) => {
    const axis = currentQuestion.axis;
    const updatedScores = {
      ...scores,
      [axis]: [...scores[axis], score]
    };
    
    setScores(updatedScores);

    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      await submitResults(updatedScores);
    }
  };

  const submitResults = async (finalScores: Record<Axis, number[]>) => {
    const avg = (arr: number[]) => arr.length > 0 ? arr.reduce((a, b) => a + b) / arr.length : 0.5;

    const result = {
      riskPreference: avg(finalScores.risk),
      longTermInvestment: avg(finalScores.longTerm),
      techAffinity: avg(finalScores.tech),
      dividendPreference: avg(finalScores.dividend),
      marketSensitivity: avg(finalScores.market),
      socialContribution: avg(finalScores.social),
      personaName: "냉철한 데이터 분석가",
      personaDescription: "데이터에 기반한 철저한 분석을 통해 위험을 최소화하고 안정적인 수익을 추구하는 스타일입니다."
    };

    try {
      await investmentApi.saveResult(result);
      navigate("/investment-test/result");
    } catch (error) {
      console.error("결과 저장 실패", error);
      alert("결과 저장 중 오류가 발생했습니다.");
    }
  };

  return (
    <>
      <Header 
        title={<span className="text-[17px] font-semibold text-slate-900">투자 성향 테스트</span>}
        borderColor="border-[#ECEFF5]"
      />

      <div className="h-[100dvh] bg-[#F6F6F8] font-['Manrope',sans-serif] text-slate-900">
        <div className="relative mx-auto flex h-[100dvh] w-full max-w-[480px] flex-col overflow-hidden bg-white">
          <main className="flex h-full flex-col overflow-hidden px-6 pb-10 pt-[72px]">
            <section className="mb-6">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-[#7D7BEF]">
                  Question {currentIdx + 1}
                </p>
                <p className="text-[14px] font-medium text-slate-400">
                  {currentIdx + 1} / {questions.length}
                </p>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#7D7BEF] transition-all duration-500"
                  style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
                />
              </div>
            </section>

            <section className="flex flex-1 items-center justify-center px-4">
              <div className="mx-auto max-w-[320px] text-center">
                <h1 className="whitespace-pre-line text-[25px] font-normal leading-[1.3] tracking-[-0.04em] text-slate-900">
                  {currentQuestion.content}
                </h1>
              </div>
            </section>

            <section className="flex flex-col gap-4">
              {currentQuestion.options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleOptionClick(option.score)}
                  className="group flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-[28px] border-2 border-slate-100 bg-white px-5 py-4 text-center transition-all hover:border-[#7D7BEF]"
                >
                  <span className="text-[18px] font-normal text-slate-900 transition-colors group-hover:text-[#7D7BEF]">
                    {option.title}
                  </span>
                  <span className="text-[13px] text-slate-500">
                    {option.description}
                  </span>
                </button>
              ))}
            </section>
          </main>
        </div>
      </div>
    </>
  );
};

export default InvestmentTest1Page;
