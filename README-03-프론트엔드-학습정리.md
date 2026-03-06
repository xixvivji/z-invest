# Fintech Project 학습 정리 03 - 프론트엔드

## 1. 기술 스택
- React 19
- Axios
- lightweight-charts
- CRA 기반 빌드 환경

## 2. 라우팅/페이지 구조 (`frontend/src/App.js`)
- `/login`, `/signup`
- `/` (Home)
- `/charts`
- `/sim`
- `/market`
- `/news`
- `/league`
- `/challenges`, `/challenges/:id`, `/challenges/history`
- `/notifications`
- `/profile`

## 3. 상태관리 방식에서 배운 점
- 전역 라이브러리 없이 `App.js`에 핵심 상태를 모으고 props로 전달하는 구조.
- 인증 토큰은 `localStorage`에 저장하고, 앱 시작 시 복원.
- 화면별 폴링:
  - 홈/시뮬레이션/리그/마켓에서 주기적으로 리그 상태와 포트폴리오 갱신.
- 파생 데이터는 `useMemo`, 이벤트 핸들러는 `useCallback`으로 관리.

## 4. 사용자 경험(UX) 포인트
- 차트 다중 비교 + 정렬 + 관심종목 토글.
- 주문 전 확인 모달로 실수 주문 방지.
- 미체결/체결/랭킹 탭 분리로 정보 밀도를 제어.
- 모바일 대응을 위해 화면 폭 기준 컬럼 수 조정.

## 5. API 연동 패턴
- `API_BASE_URL`을 기준으로 Axios 호출.
- 인증 필요한 요청은 `Authorization: Bearer <token>` 헤더 사용.
- 에러 메시지는 공통 파서로 사용자에게 표시.

## 6. 컴포넌트 분리에서 얻은 교훈
- 페이지 컴포넌트를 도메인 단위로 분리하면 유지보수가 쉬워진다.
- 하지만 상위 컨테이너(`App.js`)가 너무 커지면 이후에는 상태 분리(예: custom hook, context)가 필요하다.

## 7. 다음 개선 아이디어
- `App.js`의 상태/핸들러를 도메인별 custom hook으로 분리.
- API 모듈 공통화 (`api/auth.js`, `api/sim.js` 등).
- 테스트 추가: 주문/랭킹/알림 흐름을 통합 테스트로 검증.
