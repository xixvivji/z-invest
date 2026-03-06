# Fintech Project 학습 정리 02 - 백엔드

## 1. 기술 스택
- Java 17
- Spring Boot 3.4.1
- Spring Data JPA
- PostgreSQL

## 2. 패키지/도메인 구조 이해
- `auth`: JWT 기반 인증/인가
- `stock`: 차트/시세/호가/백필
- `simulation`: 모의투자 계좌/주문/체결/랭킹/리그 시간
- `trading`: 실전 브로커 연동 계층
- `challenge`, `feed`, `notification`, `profile`, `watchlist`
- `common`: 전역 예외 처리

## 3. 핵심 API (중요 위주)
- 인증: `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`
- 시세: `GET /api/stock/chart/{code}`, `GET /api/stock/quote/{code}`, `POST /api/stock/backfill`
- 모의투자: `GET /api/sim/portfolio`, `POST /api/sim/order`, `GET /api/sim/rankings`
- 주문관리: `GET /api/sim/orders/pending`, `DELETE /api/sim/orders/pending/{orderId}`
- 실전연동: `POST /api/trading/orders`, `GET /api/trading/executions`

## 4. 설정으로 배운 점 (`application.properties`)
- DB 연결정보/인증키/거래 브로커 값을 전부 환경변수로 주입하도록 설계됨.
- 시뮬레이션 시간 모드:
  - `SIM_TIME_MODE=LIVE|REPLAY`
  - `SIM_TIME_TICK_SECONDS`, `SIM_TIME_STEP_DAYS`, `SIM_TIME_ZONE_ID`
- 주문 큐 비동기 설정:
  - `SIM_ORDER_ASYNC_ENABLED`
  - `SIM_ORDER_POLL_MILLIS`, `SIM_ORDER_BATCH_SIZE`, `SIM_ORDER_MAX_RETRIES`

## 5. 데이터 전략 학습 포인트
- `daily_price` 테이블 기반으로 과거 시세를 저장/조회해서 차트 응답 안정성을 높임.
- 백필 API + 스크립트로 특정 기간/종목 데이터를 일괄 적재함.
- 리그 날짜와 시세/체결 기준을 맞춰 공정한 시뮬레이션을 유지함.

## 6. 트러블슈팅 정리
- Read-only 트랜잭션에서 INSERT 발생:
  - 캐시 저장이 가능한 메서드에서 `readOnly=true` 제거가 필요.
- PostgreSQL 예약어 충돌:
  - 컬럼명을 예약어와 겹치지 않게 변경하고 매핑 수정.
- 백필 경계값 누락:
  - 시작/종료일 체크 로직을 분리해 누락 구간 방지.
- 부분 캐시 히트 문제:
  - 요청 범위 전체 커버 여부를 검증해 중간 공백 차트 방지.

## 7. 내가 정리한 백엔드 설계 원칙
- API는 화면 중심이 아니라 도메인 흐름 중심으로 설계한다.
- 시간/주문/체결은 항상 같은 기준으로 묶어 일관성을 지킨다.
- 캐시/백필 로직은 정상 케이스보다 경계 케이스 검증이 더 중요하다.
