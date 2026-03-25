import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Header } from "@/widgets/header/Header";
import { Button } from "@/shared/ui/button";
import {
  investmentApi,
  type InvestmentTestResult,
} from "@/shared/api/investmentApi";

const InvestmentTestResultPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const stateResult = (location.state as { result?: InvestmentTestResult } | null)?.result ?? null;
  const [result, setResult] = useState<InvestmentTestResult | null>(stateResult);
  const [loading, setLoading] = useState(!stateResult);

  useEffect(() => {
    if (stateResult) return;

    const fetchResult = async () => {
      try {
        const data = await investmentApi.getMyPropensity();
        if (data) {
          setResult(data);
        } else {
          navigate("/investment-test");
        }
      } catch (error) {
        console.error("결과 조회 실패", error);
      } finally {
        setLoading(false);
      }
    };
    void fetchResult();
  }, []);

  if (loading)
    return (
      <div className="flex h-screen items-center justify-center">
        분석 중...
      </div>
    );
  if (!result)
    return (
      <div className="flex h-screen items-center justify-center">
        결과를 불러올 수 없습니다.
      </div>
    );

  // 백엔드 데이터를 차트용 축 데이터로 변환
  const radarAxes = [
    {
      label: "위험선호",
      angle: -90,
      value: result.riskPreference,
      labelClassName: "left-1/2 top-4 -translate-x-1/2",
    },
    {
      label: "장기투자",
      angle: -30,
      value: result.longTermInvestment,
      labelClassName: "right-4 top-[28%]",
    },
    {
      label: "기술친화",
      angle: 30,
      value: result.techAffinity,
      labelClassName: "right-4 bottom-[25%]",
    },
    {
      label: "배당선호",
      angle: 90,
      value: result.dividendPreference,
      labelClassName: "bottom-4 left-1/2 -translate-x-1/2",
    },
    {
      label: "시장민감",
      angle: 150,
      value: result.marketSensitivity,
      labelClassName: "left-4 bottom-[25%]",
    },
    {
      label: "사회공헌",
      angle: 210,
      value: result.socialContribution,
      labelClassName: "left-4 top-[28%]",
    },
  ];

  const radarCenter = 160;
  const radarOuterRadius = 112;

  const polarToPoint = (angle: number, radius: number) => {
    const radian = (Math.PI / 180) * angle;
    return {
      x: radarCenter + radius * Math.cos(radian),
      y: radarCenter + radius * Math.sin(radian),
    };
  };

  const buildRadarPolygon = (radius: number, values?: number[]) => {
    return radarAxes
      .map((axis, index) => {
        const r = radius * (values ? values[index] : 1);
        const point = polarToPoint(axis.angle, r);
        return `${point.x},${point.y}`;
      })
      .join(" ");
  };

  const radarOuterPolygon = buildRadarPolygon(radarOuterRadius);
  const radarDataPolygon = buildRadarPolygon(
    radarOuterRadius,
    radarAxes.map((a) => a.value),
  );

  return (
    <>
      <Header title="나의 투자 페르소나" showBackButton={false} />
      <div className="h-screen overflow-hidden bg-[#F6F6F8] font-['Manrope',sans-serif]">
        <div className="mx-auto flex h-full w-full max-w-[480px] flex-col bg-white shadow-xl">
          <main className="flex flex-1 flex-col overflow-hidden px-6 pb-4 pt-[72px]">
            <section className="flex flex-col items-center py-2 text-center">
              <h2 className="text-[28px] font-bold text-primary">
                {result.personaName}
              </h2>
            </section>

            <section className="py-2">
              <h3 className="mb-3 text-[18px] font-semibold text-slate-900">
                투자 성향 분석
              </h3>
              <div className="relative mx-auto h-[220px] w-[220px] rounded-[28px] bg-slate-50 p-4">
                <svg className="h-full w-full" viewBox="0 0 320 320">
                  <polygon
                    points={radarOuterPolygon}
                    fill="none"
                    stroke="#CDD3DF"
                    strokeWidth="1.5"
                  />
                  {radarAxes.map((axis) => {
                    const end = polarToPoint(axis.angle, radarOuterRadius);
                    return (
                      <line
                        key={axis.label}
                        x1={radarCenter}
                        y1={radarCenter}
                        x2={end.x}
                        y2={end.y}
                        stroke="#D7DDE7"
                        strokeWidth="1.2"
                      />
                    );
                  })}
                  <polygon
                    points={radarDataPolygon}
                    fill="rgba(125,123,239,0.32)"
                    stroke="#7D7BEF"
                    strokeWidth="3"
                  />
                </svg>
                {radarAxes.map((axis) => (
                  <span
                    key={axis.label}
                    className={`absolute text-[11px] font-bold text-slate-600 ${axis.labelClassName}`}
                  >
                    {axis.label}
                  </span>
                ))}
              </div>
            </section>

            <section className="flex-1 py-2">
              <div className="rounded-2xl border border-[#7D7BEF]/20 bg-[#7D7BEF]/10 p-4">
                <p className="text-[14px] leading-relaxed text-slate-700">
                  {result.personaDescription}
                </p>
              </div>
            </section>

            <Button
              width="full"
              className="mt-4 bg-[#2DC98E] text-white"
              onClick={() => navigate("/profile")}
            >
              확인
            </Button>
          </main>
        </div>
      </div>
    </>
  );
};

export default InvestmentTestResultPage;
