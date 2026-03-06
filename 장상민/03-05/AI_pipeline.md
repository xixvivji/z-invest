## 1. ML 파이프라인이란?

데이터 수집 → 전처리 → 학습 → 추론 → 서빙까지 **모델이 실제 서비스에 반영되는 전체 흐름**.

```
Raw Data → Preprocessing → Feature Engineering → Model Training → Evaluation → Serving
```

---

## 2. 핵심 단계별 요약

### ① 데이터 수집 & 전처리
- 결측값 처리, 이상치 제거, 정규화(Normalization)
- 사용자 행동 로그(클릭, 시청 시간, 투자 내역)가 주요 피처
- **실시간 스트리밍** (Kafka) vs **배치** (Spark) 방식 선택

### ② Feature Engineering
| 피처 예시 | 설명 |
|----------|------|
| `avg_watch_time` | 숏폼 평균 시청 시간 |
| `invest_frequency` | 월 평균 투자 횟수 |
| `loss_ratio` | 손실 종목 비율 |
| `cancel_before_buy` | AI 팝업 후 취소율 |

### ③ 모델 선택
- **투자 성향 분류** → Classification (Random Forest, XGBoost)
- **리스크 요약** → LLM (GPT/Claude API 호출)
- **목표 달성 확률 예측** → Regression or Survival Model

### ④ 모델 서빙
- **실시간 추론**: REST API로 모델 서버 호출 (FastAPI + uvicorn)
- **배치 추론**: 일 1회 성향 점수 재계산 후 DB 저장
- 모델 버전 관리: MLflow 또는 모델 레지스트리 사용

---

## 3. Z맘대로 적용 포인트

###  AI 리스크 요약 팝업 흐름
```
사용자 매수 버튼 클릭
    ↓
종목 코드 + 유저 ID 서버 전송
    ↓
뉴스 크롤링 데이터 → LLM 3줄 요약 생성
변동성 지표 계산 → 위험도 레벨 반환
유저 성향 점수 조회 → 맞춤 경고 문구 선택
    ↓
팝업 데이터 응답 (< 2초 목표)
```

###  투자 성향 분류 모델
- 입력: 투자 내역, 취소 패턴, 시청 콘텐츠 카테고리
- 출력: `안정형 / 중립형 / 공격형` 3단계 레이블

---

## 4. 주의할 점

| 이슈 | 대응 방법 |
|------|----------|
| 모델 응답 지연 | 캐싱 (Redis) + 비동기 처리 |
| 편향된 추천 | 다양성 지표 추가, 정기 모니터링 |
| 콜드 스타트 (신규 유저) | 기본 성향 설문 → 초기 레이블 부여 |
| LLM 환각(Hallucination) | 뉴스 출처 명시, RAG 구조 적용 |

---

## 5. 핵심 키워드 정리

- **RAG (Retrieval-Augmented Generation)**: 외부 뉴스 DB를 검색해 LLM에 맥락 주입 → 환각 감소
- **Feature Store**: 피처를 중앙에서 관리하는 저장소, 학습·추론 일관성 유지
- **Model Drift**: 시간이 지나며 데이터 분포가 바뀌어 모델 성능 하락 → 정기 재학습 필요
- **A/B 테스트**: 새 모델 vs 기존 모델을 실제 트래픽으로 비교 검증