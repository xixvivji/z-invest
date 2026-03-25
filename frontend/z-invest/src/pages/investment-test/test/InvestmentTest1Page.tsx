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

  const getPersona = (s: Record<Axis, number[]>): { name: string; description: string } => {
    const avg = (arr: number[]) => arr.length > 0 ? arr.reduce((a, b) => a + b) / arr.length : 0.5;
    const r = avg(s.risk);
    const l = avg(s.longTerm);
    const t = avg(s.tech);
    const d = avg(s.dividend);
    const m = avg(s.market);
    const sc = avg(s.social);

    const candidates = [
      { name: "혁신 기술 탐험가",     score: r * 0.5 + t * 0.5,
        description: "새로운 기술과 트렌드에 빠르게 반응하며 고위험·고수익을 추구하는 도전적인 투자자입니다." },
      { name: "단기 차익 트레이더",   score: r * 0.45 + m * 0.45 + (1 - l) * 0.1,
        description: "시장 흐름을 예민하게 읽고 빠른 매매로 단기 차익을 실현하는 민첩한 투자자입니다." },
      { name: "장기 성장 추구자",     score: l * 0.6 + (1 - d) * 0.4,
        description: "기업의 장기적 성장 가능성을 믿고 꾸준히 보유하며 복리 효과를 노리는 투자자입니다." },
      { name: "안정적 배당 투자자",   score: d * 0.6 + (1 - r) * 0.4,
        description: "꾸준한 배당 수익과 낮은 변동성을 선호하며 현금흐름을 중시하는 안정 지향 투자자입니다." },
      { name: "냉철한 데이터 분석가", score: m * 0.5 + (1 - r) * 0.3 + (1 - t) * 0.2,
        description: "데이터에 기반한 철저한 분석을 통해 위험을 최소화하고 안정적인 수익을 추구하는 투자자입니다." },
      { name: "ESG 가치 투자자",      score: sc * 0.5 + l * 0.3 + (1 - r) * 0.2,
        description: "수익보다 사회적 가치를 중시하며, 지속 가능한 기업에 투자하는 신념형 투자자입니다." },
      { name: "균형 잡힌 투자자",     score: 0.4,
        description: "특정 스타일에 치우치지 않고 다양한 전략을 유연하게 활용하는 올라운드 투자자입니다." },
    ];

    return candidates.reduce((best, p) => p.score > best.score ? p : best);
  };

  const submitResults = async (finalScores: Record<Axis, number[]>) => {
    const avg = (arr: number[]) => arr.length > 0 ? arr.reduce((a, b) => a + b) / arr.length : 0.5;
    const persona = getPersona(finalScores);

    const result = {
      riskPreference: avg(finalScores.risk),
      longTermInvestment: avg(finalScores.longTerm),
      techAffinity: avg(finalScores.tech),
      dividendPreference: avg(finalScores.dividend),
      marketSensitivity: avg(finalScores.market),
      socialContribution: avg(finalScores.social),
      personaName: persona.name,
      personaDescription: persona.description,
    };

    try {
      await investmentApi.saveResult(result);
      navigate("/investment-test/result", { state: { result } });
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
