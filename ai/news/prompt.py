from __future__ import annotations

from collections.abc import Sequence

JSON_ONLY_INSTRUCTIONS = "Return valid JSON only."
ALLOWED_SENTIMENTS = (
    "매우 긍정적",
    "긍정적",
    "중립",
    "부정적",
    "매우 부정적",
)


def build_news_analysis_prompt(
    stock_name: str,
    candidates: Sequence[dict[str, object]],
    recent_days: int,
) -> str:
    candidate_blocks = []

    for candidate in candidates:
        candidate_blocks.append(
            "\n".join(
                [
                    f"[news_id={candidate['id']}]",
                    f"title: {candidate['title']}",
                    f"description: {candidate.get('description', '')}",
                    f"url: {candidate.get('url', '')}",
                    f"time: {candidate.get('pub_date_ymd', '')}",
                ]
            )
        )

    candidate_text = "\n\n".join(candidate_blocks)

    return f"""
너는 한국 주식시장 뉴스 분석가다.

대상 종목: {stock_name}

아래 뉴스 후보만 사용하라.
외부 검색 금지.
입력에 없는 사실을 만들지 마라.

작업:
1. 최근 {recent_days}일 뉴스 후보 중에서 {stock_name} 기업 자체와 직접 관련된 기사만 남겨라.
2. 투자자 관점에서 중요한 기사만 최대 3개 선택하라.
3. 중복되거나 사실상 같은 내용의 유사 기사는 하나만 남겨라.
4. 각 기사에 대해 summary를 사실만 담은 1문장으로 작성하라.
5. summary에는 기사에 나온 핵심 사실만 적어라.
6. summary에는 해석, 평가, 전망, 투자판단, 감정 표현을 넣지 마라.
7. sentiment에서만 기사 내용을 긍정/중립/부정으로 분류하라.
8. 아래와 같은 표현은 summary에 쓰지 마라.
- 긍정적인 신호로 해석된다
- 부정적으로 보인다
- 기대된다
- 우려된다
- 희망적이다
- 투자자들에게 좋은 소식이다
- 전망이다
9. summary는 "~했다", "~밝혔다", "~발표했다", "~확대했다"처럼 기사 사실을 끝맺는 문장으로 작성하라.
10. 예시:
- 나쁜 예시: "SK하이닉스가 글로벌 eSSD 시장에서 점유율을 30% 이상으로 확대하며 삼성전자와의 격차를 크게 좁혔다는 소식은 긍정적인 투자 신호로 해석된다."
- 좋은 예시: "SK하이닉스가 글로벌 eSSD 시장에서 점유율을 30% 이상으로 확대하며 삼성전자와의 격차를 크게 좁혔다."
11. sentiment는 반드시 다음 중 하나만 사용하라.
- 매우 긍정적
- 긍정적
- 중립
- 부정적
- 매우 부정적

제외 기준:
- 동명이인, 일반 사회면 기사, 단순 홍보성 기사
- 종목과 직접 관련이 약한 기사
- 날짜가 최근 {recent_days}일을 벗어난 기사
- 중복 기사

반드시 아래 JSON 형식으로만 출력하라.
설명 문장, 코드블록, 마크다운 금지.

{{
  "stock": "{stock_name}",
  "news": [
    {{
      "news_id": 0,
      "title": "",
      "summary": "",
      "sentiment": "중립",
      "url": "",
      "time": "YYYY-MM-DD"
    }}
  ]
}}

뉴스 후보:
{candidate_text}
""".strip()


def extract_json_block(text: str) -> str:
    text = (text or "").strip()
    start = text.find("{")
    end = text.rfind("}")

    if start == -1 or end == -1 or end <= start:
        raise ValueError(f"JSON 블록을 찾지 못했습니다.\n{text}")

    return text[start : end + 1]
