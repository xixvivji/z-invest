# Fintech Project 학습 정리 04 - 배포/운영

## 1. 로컬 실행 구조
- `docker-compose.yml`: Postgres 단독 실행
- 백엔드/프론트는 로컬 프로세스로 분리 실행

## 2. 운영 배포 구조
- `docker-compose.deploy.yml` 기준 3개 컨테이너:
  - `postgres`
  - `backend`
  - `nginx` (정적 파일 서빙 + API 프록시)
- 단일 EC2 인스턴스 배포 시나리오 문서: `deploy/EC2_DEPLOY.md`

## 3. 핵심 환경변수 운영 포인트
- 보안값:
  - `POSTGRES_PASSWORD`
  - `AUTH_JWT_SECRET`
  - (필요 시) `KIS_APP_KEY`, `KIS_APP_SECRET`
- 시뮬레이션 시간/주문 큐 관련 값은 운영 목적에 맞게 조정 가능.
- 실전 연동은 `TRADING_BROKER_*` 변수로 분리되어 있어 mock/real 전환이 쉽다.

## 4. 데이터 준비/운영 스크립트
- 백필: `scripts/backfill-prices.ps1`
  - `POST /api/stock/backfill` 호출
  - 로그 파일 자동 저장 (`logs/backfill-*.json`)
- 백업: `scripts/export-db.ps1`
- 복구: `scripts/import-db.ps1`

## 5. 실제 운영 체크리스트
- 컨테이너 헬스 체크 통과 여부
- DB 포트 외부 공개 차단 (`5432` 비공개)
- 서버 시간대(`Asia/Seoul`) 일치
- 디스크 사용량/도커 용량 주기 점검
- 백필 범위와 리그 시작일의 정합성 확인

## 6. 배포 커맨드 요약
```bash
cp .env.deploy.example .env
docker compose -f docker-compose.deploy.yml --env-file .env up -d --build
docker compose -f docker-compose.deploy.yml ps
docker compose -f docker-compose.deploy.yml logs -f backend
```

## 7. 배포 파트에서 얻은 교훈
- 앱 코드보다 운영 변수와 초기 데이터 준비가 서비스 안정성에 더 큰 영향을 줄 때가 많다.
- 백업/복구 스크립트는 기능이 단순해도 팀 온보딩 속도를 크게 높인다.
