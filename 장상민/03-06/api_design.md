## REST API 설계 원칙

### 기본 규칙
- URL은 **명사** (리소스), 동사는 HTTP Method로 표현
- 복수형 사용: `/users`, `/groups`
- 계층 표현: `/groups/{group_id}/investments`

### Z맘대로 주요 API 예시

```
# 유저
GET    /users/{user_id}               → 유저 정보 조회
PATCH  /users/{user_id}/risk-type     → 투자 성향 업데이트

# 모임
POST   /groups                        → 모임 생성
GET    /groups/{group_id}             → 모임 정보 조회
POST   /groups/{group_id}/members     → 멤버 초대

# 투자
POST   /investments                   → 개인 투자 실행
GET    /investments?user_id=123       → 투자 내역 조회

# 모임 투자 & 투표
POST   /groups/{group_id}/investments → 모임 투자 제안
POST   /votes                         → 투표 참여
GET    /groups/{group_id}/investments/{id}/votes → 투표 현황

# AI 기능
GET    /ai/risk-summary?stock=005930  → 종목 리스크 요약
GET    /ai/goal-probability?group_id=1 → 목표 달성 확률 조회
```

### HTTP 상태코드 정리
| 코드 | 의미 | 사용 상황 |
|------|------|----------|
| 200 | OK | 조회 성공 |
| 201 | Created | 리소스 생성 성공 |
| 400 | Bad Request | 요청 파라미터 오류 |
| 401 | Unauthorized | 인증 토큰 없음/만료 |
| 403 | Forbidden | 권한 없음 (모임 멤버 아님 등) |
| 404 | Not Found | 리소스 없음 |
| 409 | Conflict | 중복 투표, 이미 가입된 모임 등 |
| 500 | Server Error | 서버 내부 오류 |

---

## API 응답 구조 일관성

```json
// 성공 응답
{
  "success": true,
  "data": { ... },
  "message": "투자가 완료되었습니다."
}

// 실패 응답
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "잔액이 부족합니다."
  }
}
```

> 에러 코드를 **문자열**로 정의하면 프론트에서 다국어 처리·분기 처리가 쉬워진다.

---

##  핵심 키워드 정리

- **ERD**: 엔티티와 관계를 도식화한 다이어그램, 설계 소통의 공용 언어
- **외래키(FK)**: 테이블 간 관계를 연결하는 참조 키, 무결성 보장
- **멱등성(Idempotency)**: 같은 요청을 여러 번 보내도 결과가 동일 → GET, PUT은 멱등, POST는 아님
- **페이지네이션**: 대량 데이터 응답 시 `?page=1&size=20` 또는 커서 기반으로 분할
- **버저닝**: API 변경 시 `/v1/`, `/v2/` 로 하위 호환성 유지