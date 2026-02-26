## 1. 핵심 API 정리

### 1-1. 한국투자증권 Open API (KIS Developers) — 시세 데이터

- **링크**: [https://apiportal.koreainvestment.com](https://apiportal.koreainvestment.com/)
- **비용**: 무료
- **인증**: OAuth 2.0 → Access Token 발급 (실계좌 또는 모의계좌 둘 다 발급 가능)

> 💡 **모의계좌(paper trading) 계정**으로도 API Key 발급이 가능
> 
> 
> 실계좌 없이 시세 조회 API 사용 가능 
> 

### Access Token 발급

```bash
POST https://openapi.koreainvestment.com:9443/oauth2/tokenP
```

```json
Body:
{
  "grant_type": "client_credentials",
  "appkey": "{APP_KEY}",
  "appsecret": "{APP_SECRET}"
}

Response:
{
  "access_token": "eyJ...",
  "token_type": "Bearer",
  "expires_in": 86400
}
```

---

### 📌 주식 현재가 조회

```bash
GET https://openapi.koreainvestment.com:9443/uapi/domestic-stock/v1/quotations/inquire-price
    ?FID_COND_MRKT_DIV_CODE=J&FID_INPUT_ISCD=005930

Headers:
  authorization: Bearer {access_token}
  appkey: {APP_KEY}
  appsecret: {APP_SECRET}
  tr_id: FHKST01010100
```

```json
// 응답 핵심 필드
{
  "output": {
    "stck_prpr": "75400",      // 현재가
    "prdy_vrss": "1200",       // 전일 대비
    "prdy_ctrt": "1.62",       // 등락률(%)
    "acml_vol": "12345678",    // 누적 거래량
    "stck_hgpr": "76000",      // 당일 최고가
    "stck_lwpr": "74500"       // 당일 최저가
  }
}
```

---

### 📌 주식 일봉 차트 조회

```bash
GET /uapi/domestic-stock/v1/quotations/inquire-daily-price
    ?FID_COND_MRKT_DIV_CODE=J
    &FID_INPUT_ISCD=005930
    &FID_PERIOD_DIV_CODE=D    # D=일, W=주, M=월
    &FID_ORG_ADJ_PRC=0

Headers:
  tr_id: FHKST01010400
```

---

### 📌 실시간 체결가 (WebSocket)

javascript

```jsx
// WebSocket 연결
const ws = new WebSocket("ws://ops.koreainvestment.com:21000");

// 구독 요청
ws.send(JSON.stringify({
  header: {
    approval_key: "{APPROVAL_KEY}",  // 실시간 접속키 별도 발급 필요
    custtype: "P",
    tr_type: "1",
    content_type: "utf-8"
  },
  body: {
    input: {
      tr_id: "H0STCNT0",   // 실시간 체결가
      tr_key: "005930"      // 종목코드
    }
  }
}));

// 수신 데이터 파싱
ws.onmessage = (event) => {
  const data = event.data.split("^");
  const price = data[2];   // 현재가
  const volume = data[9];  // 체결량
};
```

> 💡 실시간 체결가는 **승인키(approval_key)** 가 별도로 필요하고
> 
> 
> `POST /oauth2/Approval` 로 발급하며 하루 단위로 갱신됨
> 

---

### 📌 호가 조회

```bash
GET /uapi/domestic-stock/v1/quotations/inquire-asking-price-exp-ccn
    ?FID_COND_MRKT_DIV_CODE=J&FID_INPUT_ISCD=005930

Headers:
  tr_id: FHKST01010200
```

---

### ⚠️ KIS API 사용 시 주의사항

| 항목 | 내용 |
| --- | --- |
| 호출 제한 | 초당 20건 (초과 시 429 에러) |
| 운영 시간 | 장중 09:00~15:30 (장외 시간은 전일 종가 반환) |
| 모의계좌 | 시세 조회는 실계좌와 동일하게 사용 가능 |
| Base URL | 실계좌: `openapi.koreainvestment.com:9443` |

---

### 1-2. 공시 데이터 — DART Open API

- **링크**: [https://opendart.fss.or.kr](https://opendart.fss.or.kr/)
- **비용**: 무료 (API Key 무료 발급)

```bash
# 공시 목록
GET https://opendart.fss.or.kr/api/list.json
    ?crtfc_key={API_KEY}&corp_code={종목코드}&bgn_de=20240101

# 재무제표
GET https://opendart.fss.or.kr/api/fnlttSinglAcnt.json
    ?crtfc_key={API_KEY}&corp_code={종목코드}&bsns_year=2024&reprt_code=11011
    # 11011=사업보고서 / 11012=반기 / 11013=1분기 / 11014=3분기
```

> 💡 DART의 `corp_code`는 종목코드(005930)와 다르다
> 
> 
> `corpCode.zip` 파일을 다운받아 매핑된 테이블을 만들어두거나
> 
> `/api/company.json?stock_code=005930` 으로 corp_code를 조회해올 수 있음
> 

---

### 1-3. 뉴스 데이터 — 네이버 뉴스 검색 API

- **링크**: https://developers.naver.com/docs/search/news
- **비용**: 무료 (일 25,000건)

### 동작 방식

`query=삼성전자` 로 검색하면 제목 또는 본문에 삼성전자가 포함된 뉴스를 가져온다

하지만 본문 내용은 포함되지 않고 제목이나 요약, 링크, 날짜만 반환된다

⚠️단순 키워드 검색이라 종목과 투자와 무관한 기사도 섞일 수 있음

```bash
GET https://openapi.naver.com/v1/search/news.json
    ?query=삼성전자&display=10&sort=date

Headers:
  X-Naver-Client-Id: {CLIENT_ID}
  X-Naver-Client-Secret: {CLIENT_SECRET}
```

- 실제 응답 예시

```json
{
  "lastBuildDate": "Mon, 24 Feb 2026 09:32:00 +0900",
  "total": 142873,
  "start": 1,
  "display": 1,
  "items": [
    {
      "title": "삼성전자, HBM4 독자 개발 선언…SK하이닉스와 정면 승부",
      "originallink": "https://www.etnews.com/20260224000123",
      "link": "https://n.news.naver.com/article/030/0003456789",
      "description": "삼성전자가 차세대 고대역폭메모리(HBM4)를 독자 개발하겠다고 공식 선언했다. 엔비디아 납품을 위해 SK하이닉스와 본격적인 경쟁에 나선다는 전략으로, 시장에서는 하반기 실적 반등 기대감이 커지고 있다.",
      "pubDate": "Mon, 24 Feb 2026 08:15:00 +0900"
    }
  ]
}
```

---

## 2. 금융 ACID 트랜잭션

우리의 서비스는 실계좌 연동이 없어서 모든 거래가 자체 DB 안에서만 발생함

트랜잭션 구조는 실제 서비스보다 단순하게 진행 될꺼 같으나 아무래도 핀테크 프로젝트이기 때문에 잔고가 꼬이거나 중복 주문이 생기면 서비스 신뢰성이 무너지기 때문에 ACID는 반드시 신경써서 지켜야 할꺼같다

---

### 2-1. ACID 4가지 속성

| 속성 | 영문 | 핵심 의미 |
| --- | --- | --- |
| **원자성** | Atomicity | 전부 성공 or 전부 실패 중간 상태 없음 |
| **일관성** | Consistency | 트랜잭션 전후 데이터 규칙이 항상 유지됨 |
| **격리성** | Isolation | 동시 요청이 들어와도 서로 간섭 없음 |
| **지속성** | Durability | 완료된 트랜잭션은 서버 장애에도 유지됨 |

---

### 2-2. 서비스 투자에서 발생할 수 있는 실제 문제들

### 문제 1: 원자성 — 잔고 차감은 됐는데 보유 종목 저장 실패

```bash
매수 처리 시:
1. balance 차감  ✅
2. holdings 테이블에 종목 추가  ❌ (DB 오류)

→ 돈은 빠졌는데 종목은 없는 상태
```

```sql
-- 해결: 하나의 트랜잭션으로 묶기
BEGIN;

  -- 1. 잔고 차감 (잔고 부족이면 조건 불충족 → 0 rows → ROLLBACK 처리)
  UPDATE users
  SET    balance = balance - 500000
  WHERE  id      = 1
  AND    balance >= 500000;

  -- 2. 보유 종목 추가 or 수량/평균단가 업데이트
  INSERT INTO holdings (user_id, stock_code, quantity, avg_price)
  VALUES (1, '005930', 10, 50000)
  ON CONFLICT (user_id, stock_code)
  DO UPDATE SET
    quantity  = holdings.quantity + 10,
    avg_price = (
                  holdings.avg_price * holdings.quantity
                  + 50000 * 10
                )
                / (holdings.quantity + 10);

  -- 3. 주문 이력 저장
  INSERT INTO order_history (user_id, stock_code, type, quantity, price)
  VALUES (1, '005930', 'BUY', 10, 50000);

COMMIT;
-- 1~3 중 하나라도 실패 시 → 전부 ROLLBACK
```

---

### 문제 2: 격리성 — 가상 잔고 동시 차감 (더블 스펜딩)

```bash
가상 잔고: 100만원
동시 요청 A: 70만원어치 매수
동시 요청 B: 60만원어치 매수

→ 둘 다 잔고 100만원 확인 후 통과
→ 가상 잔고가 -30만원이 됨
```

```sql
-- 해결: SELECT FOR UPDATE 로 조회 시점에 행 잠금
BEGIN;

  -- 잠금 획득: 다른 트랜잭션은 이 행에 접근 대기
  SELECT balance
  FROM   users
  WHERE  id = 1
  FOR UPDATE;

  -- 잔고 차감 (부족하면 0 rows → 앱에서 에러 처리)
  UPDATE users
  SET    balance = balance - 700000
  WHERE  id      = 1
  AND    balance >= 700000;

COMMIT;
```

---

### 문제 3: 멱등성 — 매수 버튼 두 번 클릭

`문제: 사용자가 "매수" 버튼을 빠르게 두 번 클릭
결과: 같은 주문이 2번 처리됨 → 가상 잔고 2배 차감`

javascript

```jsx
// 클라이언트: 요청 시 고유 키 생성
const idempotencyKey = `order_${userId}_${Date.now()}`;

// 서버: 같은 key 재요청이면 캐시된 응답 반환
const cached = await redis.get(idempotencyKey);
if (cached) return JSON.parse(cached);

// 처리 후 Redis에 저장 (1시간 TTL)
await redis.setex(idempotencyKey, 3600, JSON.stringify(result));
```

> 💡 프론트에서 버튼 `disabled` 처리와 병행하면 더 안전하게 처리 할 수 있음
> 

---

### 2-3. 격리 수준 선택

| 격리 수준 | 설명 | 적합도 |
| --- | --- | --- |
| READ UNCOMMITTED | 커밋 안 된 데이터도 읽음 | ❌ 사용 X |
| READ COMMITTED | 커밋된 데이터만 읽음 | ⚠️ 잔고 동시 차감 문제 있음 |
| REPEATABLE READ | 트랜잭션 내 같은 쿼리는 같은 결과 | ✅ 권장 (MySQL InnoDB 기본값) |
| SERIALIZABLE | 완전 순차 처리 | ✅ 가장 안전, 성능 낮음 |

> 💡 우리 서비스에서 사용할 PostgreSQL 기본값은 READ COMMITTED이다
> 
> 
> 잔고 처리 트랜잭션에서는 `FOR UPDATE`로 행 단위 잠금을 명시적으로 걸어주는 게 실용적이라고 함
>