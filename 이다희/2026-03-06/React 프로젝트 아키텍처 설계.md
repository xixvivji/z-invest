# React 프로젝트 아키텍처 설계

React 프로젝트의 규모가 커질수록 코드의 **유지보수성, 확장성, 협업 효율성**이 중요해진다. 이를 위해 프로젝트 초기 단계에서 **아키텍처 설계**를 명확하게 하는 것이 중요하다.

#### ⭐ React 프로젝트를 설계할 때 고려해야 할 핵심 요소

- 컴포넌트 설계 원칙
- 폴더 구조
- 상태 관리 전략
- API 관리 전략
- 재사용 컴포넌트 설계

---

## 1. 컴포넌트 설계 원칙

React는 **컴포넌트 기반 UI 라이브러리**이기 떄문에 컴포넌트 설계가 매우 중요하다.

### 1.1 Single Responsibility Principle (단일 책임 원칙)

하나의 컴포넌트는 **하나의 역할만 수행**하도록 설계한다.

❌ 나쁜 예

```
UserProfile
- 사용자 정보 표시
- 사용자 수정
- API 요청
- 스타일 처리
```

⭕ 좋은 예

```
UserProfile
UserProfileCard
UserProfileEdit
```

---

### 1.2 Presentational vs Container Pattern

컴포넌트를 **UI 컴포넌트**와 **로직 컴포넌트**로 분리한다.

#### Presentational Component

- UI 중심
- 상태 최소화
- 재사용 가능

```js
Button;
Card;
Modal;
```

#### Container Component

- 데이터 처리
- 상태 관리
- API 호출

```js
UserContainer;
InvestmentContainer;
```

---

### 1.3 컴포넌트 크기 관리

컴포넌트는 **너무 커지지 않도록 분리**한다.

일반적으로 다음 기준을 활용한다.

- 파일 200줄 이상 -> 분리 고려
- UI + 비즈니스 로직 혼합 -> 분리

---

## 2. 폴더 구조 설계

프로젝트 규모가 커질수록 **폴더 구조가 중요**하다.

React 프로젝트에서 많이 사용하는 구조는 **Feature-Sliced Design (FSD)** 이다.

#### FSD 기본 구조

```
src
 ├ app
 ├ pages
 ├ widgets
 ├ features
 ├ entities
 └ shared
```

### 2.1 app

애플리케이션의 **최상위 설정**

```
app
 ├ providers
 ├ router
 └ index.tsx
```

예

- Router 설정
- 글로벌 Provider
- 앱 초기 설정

### 2.2 pages

각 **페이지 단위 컴포넌트**

```
pages
├ login
├ home
├ investment
```

예

```
pages
└ investment
    └ InvestmentPage.tsx
```

### 2.3 widgets

**페이지를 구성하는 UI 블록**

예

```
widgets
 ├ navbar
 ├ sidebar
 └ dashboard
```

특징

- 여러 feature를 조합
- 페이지 UI 구성 요소

### 2.4 features

**사용자 행동 중심 기능**

예

```
features
├ login
├ signup
├ buy-stock
└ sell-stock
```

예시

```
features
└ login
    ├ LoginForm.tsx
    ├ api
    └ model
```

### 2.5 entities

**핵심 데이터 모델**

예

```
entities
 ├ user
 ├ stock
 └ investment
```

예시

```
entities
 └ user
     ├ model
     ├ api
     └ ui
```

### 2.6 shared

**프로젝트 전반에서 재사용되는 코드**

예

```
shared
 ├ ui
 ├ hooks
 ├ utils
 └ config
```

예시

```
shared
 ├ ui
 │   ├ Button
 │   ├ Modal
 │   └ Input
 ├ hooks
 └ utils
```

---

## 3. 상태 관리 전략

React 애플리케이션에는 두 가지 상태가 존재한다.

### 3.1 Client State

UI 관련 상태

예

- 모달 열림 여부
- 탭 상태
- 다크모드

사용기술

```
useState
useContext
Zustand
Redux
```

---

### 3.2 Server State

서버에서 가져오는 데이터

예

- 사용자 정보
- 투자 데이터
- 주식 정보

사용 기술

```
React Query (TanStack Query)
```

---

### 3.3 상태 관리 전략 예시

핀테크 앱 예시

| 상태          | 관리 방법   |
| ------------- | ----------- |
| 로그인 사용자 | Zustand     |
| 투자 데이터   | React Query |
| 알림 상태     | Zustand     |
| UI 상태       | useState    |

---

## API 관리 전략

API 요청 코드를 **컴포넌트에서 직접 작성하지 않는 것**이 중요하다.

### 4.1 API 레이어 분리

예

```
api
 └ userApi.ts
```

```ts
export const getUser = () => {
  return axios.get("/api/user");
};
```

---

### 4.2 React Query 활용

서버 데이터 관리

```js
const { data, isLoading } = useQuery({
  queryKey: ["user"],
  queryFn: getUser,
});
```

장점

- 캐싱
- 자동 리패칭
- 로딩 상태 관리

---

## 5. 재사용 컴포넌트 설계

재사용 가능한 컴포넌트를 설계하면 **개발 속도와 유지보수성이 크게 향상**된다.

### 5.1 공통 UI 컴포넌트

shared/ui에 위치

예

```
shared/ui
 ├ Button
 ├ Modal
 ├ Input
 └ Card
```

---

### 5.2 Props 기반 설계

컴포넌트는 **props를 통해 유연하게 동작하도록 설계한다.**

예

```js
<Button variant="primary" size="large">
  투자하기
</Button>
```

---

### 5.3 디자인 시스템 기반

재사용 컴포넌트는 **일관된 UI 규칙**을 따른다.

예

- 버튼 색상 규칙
- 폰트 크기
- spacing

---

## 결론

React 프로젝트의 성공적인 개발을 위해서는 **초기 아키텍처 설계가 매우 중요하다.**

핵심 포인트

1. 컴포넌트는 단일 책임 원칙을 따른다.
2. 명확한 폴더 구조를 설계한다.
3. Client State와 Server State를 구분한다.
4. API 요청 로직을 분리한다.
5. 재사용 가능한 컴포넌트를 설계한다.

이러한 구조를 적용하면 **프로젝트 확장성과 협업 효율성을 크게 높일 수 있다.**
