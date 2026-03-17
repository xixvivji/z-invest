from __future__ import annotations

from collections.abc import Sequence

JSON_ONLY_INSTRUCTIONS = "Return valid JSON only."
ALLOWED_SENTIMENTS = (
    "긍정",
    "중립",
    "부정",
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
                    f"title: {candidate['title']}",
                    f"description: {candidate.get('description', '')}",
                    f"url: {candidate.get('url', '')}",
                    f"time: {candidate.get('pub_date_ymd', '')}",
                ]
            )
        )

    candidate_text = "\n\n".join(candidate_blocks)

    return f"""
당신은 한국 주식시장 종목 뉴스를 정리하는 분석가다.

대상 종목: {stock_name}

아래 뉴스 후보만 사용하라.
외부 검색은 하지 말라.
입력에 없는 사실을 만들지 말라.

작업:
1. 최근 {recent_days}일 내 뉴스 후보 중에서 {stock_name}과 직접 관련된 기사만 고르라.
2. 투자자 관점에서 중요한 기사만 최대 3개 선택하라.
3. 같은 사안의 중복 기사는 1개만 남겨라.
4. 각 기사에 대해 summary를 사실 중심의 1문장 요약으로 작성하라.
5. summary는 입력된 기사 정보를 벗어나면 안 된다.
6. summary에는 해석, 평가, 공포, 감정적 표현을 넣지 말라.
7. sentiment는 기사 내용을 기준으로 긍정/중립/부정 중 하나로 반환하라.
8. title은 입력 기사 원문 제목과 매칭하기 위한 키로만 사용하므로 원문과 동일하게 유지하라.
9. 반드시 JSON만 반환하라.

제외 기사:
- 채용, 사내 행사, 단순 홍보성 기사
- 종목과 직접 관련성이 약한 기사
- 날짜가 최근 {recent_days}일을 넘은 기사

반환 JSON 형식:
{{
  "stock": "{stock_name}",
  "news": [
    {{
      "title": "",
      "summary": "",
      "sentiment": "",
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
        raise ValueError(f"JSON block not found.\n{text}")

    return text[start : end + 1]
