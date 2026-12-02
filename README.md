<div align="center">

![Z멋대로 로고](<docs/images/z_logo.jpg>)

<br>
<br>

> # Z멋대로
> ### 숏폼 기반 AI 투자 + 그룹 공동 투자 플랫폼
> **Z멋대로**는 MZ세대를 위한 스마트 주식 투자 앱입니다.  
> 숏폼 콘텐츠로 종목을 발굴하고, AI가 심층 분석을 제공하며,  
> 친구들과 함께 그룹을 만들어 공동으로 투자하는 새로운 투자 경험을 제공합니다.

</div>

## 김지원의 기여

- 한국투자증권(KIS) API를 연결하고 스케줄러로 시세를 수집했습니다. 주식 데이터가 중복으로 쌓이는 경우를 수정했습니다. [시세 수집 스케줄러](https://github.com/xixvivji/z-invest/blob/9d6ce8dd02d4b946612e712985f198496dccf03f/backend/src/main/java/com/ssafy/backend/domain/stock/support/StockScheduler.java)
- 매수·매도와 DB 저장, FCM 푸시 알림을 담당했습니다. 예수금을 이체하거나 출금할 때 PIN을 검증하는 절차도 추가했습니다. [PIN 검증 변경](https://github.com/xixvivji/z-invest/commit/fed9bf7e60f5b2bbde41f18a6c2a3438199e8883)

![Z멋대로 서비스 랜딩 화면](<docs/images/z_invest (1).png>)

---

<div align="center">

## 📆 목차

<br><br>

**[프로젝트 개요](#-프로젝트-개요)**

**[주요 기능](#-주요-기능)**

**[기술 스택](#기술-스택)**

**[시스템 아키텍처](#시스템-아키텍처)**

**[ERD](#erd)**

</div>

<br>
<br><br>
<br>

---

<div align="center">

## 👥 팀 구성

<br>

<table>
  <tr>
    <th>이름</th>
    <th>역할</th>
    <th>담당 기능</th>
    <th>GitHub</th>
  </tr>
  <tr>
    <td><nobr>정유찬</nobr></td>
    <td>Infra</td>
    <td>CI/CD 및 인프라, 무중단 배포, Prometheus·Grafana 기반 모니터링 및 시각화 구축 기능 기획 · 개발</td>
    <td><a href="https://github.com/ghost-98">@ghost-98</a></td>
  </tr>
  <tr>
    <td><nobr>문희성</nobr></td>
    <td>AI</td>
    <td>숏폼 STT 추출 및 요약, 뉴스 감성분석 및 공시자료 기반 리포트 생성 기능 구현 공통 기능 기획 · 개발</td>
    <td><a href="https://github.com/heeseongg">@heeseongg</a></td>
  </tr>
  <tr>
    <td><nobr>박정희</nobr></td>
    <td>Frontend</td>
    <td>UI/UX 와이어프레임·프로토타입 설계, API 연동 및 명세 정의, 사용자 흐름 기반 인터페이스 기능 기획·개발</td>
    <td><a href="https://github.com/parkjeonghhee">@parkjeonghhee</a></td>
  </tr>
  <tr>
    <td><nobr>이다희</nobr></td>
    <td>Frontend / Backend</td>
    <td>UI-UX 및 상태관리, 관리자 로그인, 와이어프레임/프로토타입 설계, 노션 관리 공통 기능 기획 · 개발</td>
    <td><a href="https://github.com/seonokzo">@seonokzo</a></td>
  </tr>
  <tr>
    <td><nobr>장상민</nobr></td>
    <td>Backend</td>
    <td>금융망 트랜젝션, 그룹투자, 실시간 소켓, 숏폼 업로드 피드/추천 알고리즘, 랜딩페이지 기능 기획 · 개발</td>
    <td><a href="https://github.com/thermoCat">@thermoCat</a></td>
  </tr>
  <tr>
    <td><nobr>김지원</nobr></td>
    <td>Backend</td>
    <td>주식 KIS 연동 및 스케줄링, 주식 거래(매수/매도), DB, FCM 푸시 알림, 프로젝트 공통 기능 기획 · 개발</td>
    <td><a href="https://github.com/xixvivji">@xixvivji</a></td>
  </tr>
</table>

<br>
<br><br>
<br>

---

## 📄 프로젝트 개요

<br>

**Z멋대로**는 MZ세대를 위한 숏폼 기반 AI 주식 투자 플랫폼입니다.

**스크롤 하나로 파악하는 숏폼 종목 인사이트**,  
**6가지 지표를 종합하는 AI 심층 분석 리포트**,  
**민주적 의사결정으로 운용하는 그룹 공동 투자**,  
**수수료 혜택을 제공하는 오늘의 주식 퀴즈**,  
**나의 투자 성격을 파악하는 투자 성향 테스트**

보고, 따라하고, 함께 투자하는 즐거운 투자 경험을 제공합니다.

</div>

<br>
<br>

<table>
  <tr>
    <td><img src="docs/images/z_invest (1).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (2).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (3).png" width="100%"/></td>
  </tr>
  <tr>
    <td><img src="docs/images/z_invest (4).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (5).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (6).png" width="100%"/></td>
  </tr>
</table>

<br>
<br><br>
<br>

---

<div align="center">

## 💡 주요 기능

<br>

</div>

### 1. 숏폼 투자 피드

- 종목 관련 숏폼 영상을 스크롤하며 직관적으로 트렌드 파악
- **추천 / 팔로잉 / 공식** 탭으로 취향에 맞게 피드 구성
- 영상 위 AI INSIGHT 패널로 핵심 투자 포인트 즉시 확인
- 소액 바로 투자 버튼으로 영상 시청 후 즉시 매수 가능

<table>
  <tr>
    <td><img src="docs/images/z_invest (7).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (8).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (9).png" width="100%"/></td>
  </tr>
  <tr>
    <td><img src="docs/images/z_invest (10).png" width="100%"/></td>
  </tr>
</table>

<br><br><br>

### 2. AI 종목 심층 분석 리포트

- **투자 판단 요약**: AI가 매수/매도/홀딩을 종합 판단하고 근거 제시
- **성장성 분석**: 예상 매출 추이를 차트로 시각화
- **리스크 체크**: 시장변동성·실적신뢰도·경쟁도 등 다차원 리스크 평가
- **최신 뉴스**: 관련 뉴스를 긍정/부정 감성으로 분류하여 제공
- **동종 업계 비교**: PER 등 핵심 지표로 경쟁사 비교
- **밸류에이션 분석**: 52주 밴드 기준 현재 주가 위치 시각화

<table>
  <tr>
    <td><img src="docs/images/z_invest (11).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (12).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (13).png" width="100%"/></td>
  </tr>
  <tr>
    <td><img src="docs/images/z_invest (14).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (15).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (16).png" width="100%"/></td>
  </tr>
  <tr>
    <td><img src="docs/images/z_invest (17).png" width="100%"/></td>
  </tr>
</table>

<br><br><br>

### 3. AI 투자 도우미 (주문 전 체크)

- 주문 버튼 클릭 시 AI가 핵심 체크포인트를 요약 제시
- 현재 주문 판단, 최근 수급 흐름, 리스크 점검을 한눈에 확인
- "다시 검토하기" 또는 최종 매수/매도 진행 선택 가능

<table>
  <tr>
    <td><img src="docs/images/z_invest (18).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (19).png" width="100%"/></td>
  </tr>
</table>

<br><br><br>

### 4. 개인 투자 관리

- **관심종목**: 원하는 종목 즐겨찾기 및 실시간 가격 모니터링
- **보유종목**: 현재 보유 종목 수량 · 평가금액 관리
- **주문내역**: 미체결 / 체결 주문 내역 조회 및 주문 수정 · 취소
- **잔고/손익**: 총 평가 손익 및 보유 주식 손익률 한눈에 확인

<table>
  <tr>
    <td><img src="docs/images/z_invest (20).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (21).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (22).png" width="100%"/></td>
  </tr>
  <tr>
    <td><img src="docs/images/z_invest (23).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (24).png" width="100%"/></td>
  </tr>
</table>

<br><br><br>

### 5. 포트폴리오

- 총 자산과 기준 가격 대비 손익을 대시보드로 확인
- 개인 포트폴리오와 모임 포트폴리오를 카드 형태로 통합 조회

<table>
  <tr>
    <td><img src="docs/images/z_invest (25).png" width="100%"/></td>
  </tr>
</table>

<br><br><br>

### 6. 그룹(모임) 공동 투자

MZ세대의 투자 문화에 맞는 **민주적 공동 투자** 플로우를 제공합니다.

#### 6-1. 모임 생성 & 초대
- 카테고리(여행, 자동차, 주거, 선물 등) 선택 후 모임 생성
- 목표 금액, 멤버별 투자 금액, 목표 종료일 설정
- 친구 검색으로 멤버 초대, 초대 코드 공유 가능

<table>
  <tr>
    <td><img src="docs/images/z_invest (26).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (27).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (28).png" width="100%"/></td>
  </tr>
  <tr>
    <td><img src="docs/images/z_invest (29).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (30).png" width="100%"/></td>
  </tr>
</table>

<br>

#### 6-2. 그룹 충전 & 투자 제안
- 개인 계좌에서 모임 계좌로 원하는 금액 충전
- 종목 선택 → 투자 예산 → 주문 방식(시장가/지정가) → 제안 사유 작성 후 제출

<table>
  <tr>
    <td><img src="docs/images/z_invest (31).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (32).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (33).png" width="100%"/></td>
  </tr>
  <tr>
    <td><img src="docs/images/z_invest (34).png" width="100%"/></td>
  </tr>
</table>

<br>

#### 6-3. 멤버 투표 → 리더 최종 확정
- 모든 멤버가 찬성/반대 투표 참여
- 투표 완료 후 리더가 최종 매수 확정 → 자동 주문 실행

<table>
  <tr>
    <td><img src="docs/images/z_invest (35).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (36).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (37).png" width="100%"/></td>
  </tr>
  <tr>
    <td><img src="docs/images/z_invest (38).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (39).png" width="100%"/></td>
  </tr>
</table>

<br>

#### 6-4. 모임 포트폴리오 & 해산
- 목표 금액 대비 진행률, 투자 금액 / 남은 예수금 조회
- 최근 포트폴리오 변동 활동 피드 제공
- 모임 해산 시 멤버 투표 → 통과 후 자동 청산 및 정산

<table>
  <tr>
    <td><img src="docs/images/z_invest (40).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (41).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (42).png" width="100%"/></td>
  </tr>
  <tr>
    <td><img src="docs/images/z_invest (43).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (44).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (45).png" width="100%"/></td>
  </tr>
</table>

<br>

#### 6-5. 모임 관리
- 참여 중인 모임 목록과 각 모임의 상태를 한눈에 확인

<table>
  <tr>
    <td><img src="docs/images/z_invest (46).png" width="100%"/></td>
  </tr>
</table>

<br><br><br>

### 7. 오늘의 주식 퀴즈

- 매일 새로운 주식 OX/객관식 퀴즈 출제
- 정답 시 **수수료 무료 거래권** 즉시 지급
- 퀴즈 해설로 주식 기초 개념 자연스럽게 학습

<table>
  <tr>
    <td><img src="docs/images/z_invest (47).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (48).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (49).png" width="100%"/></td>
  </tr>
</table>

<br><br><br>

### 8. 프로필 & 알림

- 팔로워/팔로잉 기반 소셜 네트워크
- 좋아요한 숏폼 영상 모아보기
- 모임 투표 진행, 투자 실행, 해산 확정 등 실시간 알림

<table>
  <tr>
    <td><img src="docs/images/z_invest (50).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (51).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (53).png" width="100%"/></td>
  </tr>
</table>

<br><br><br>

### 9. 투자 성향 테스트

- 6개의 시나리오형 질문으로 나의 투자 성격 진단
- 위험선호·장기투자·기술선호·배당선호·시장대응·사회기여 6축 레이더 차트로 시각화
- **ESG 가치 투자자, 혁신 기술 탐험가** 등 맞춤형 투자 성향 유형 도출

<table>
  <tr>
    <td><img src="docs/images/z_invest (55).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (52).png" width="100%"/></td>
    <td><img src="docs/images/z_invest (54).png" width="100%"/></td>
  </tr>
</table>

<br>
<br><br>
<br>

---

<a id="기술-스택"></a>
<div align="center">

## 🛠️ 기술 스택

<br>

### ⚙️ Backend

![Java](https://img.shields.io/badge/Java_17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot_3.4-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![Spring Data JPA](https://img.shields.io/badge/Spring_Data_JPA-6DB33F?style=for-the-badge&logo=spring&logoColor=white)
![Spring Security](https://img.shields.io/badge/Spring_Security-6DB33F?style=for-the-badge&logo=springsecurity&logoColor=white)
![WebSocket](https://img.shields.io/badge/STOMP_WebSocket-010101?style=for-the-badge&logo=socketdotio&logoColor=white)

### 🗄️ Database & Infrastructure

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![AWS S3](https://img.shields.io/badge/AWS_S3-569A31?style=for-the-badge&logo=amazons3&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)

### 🔐 인증 & 보안

![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Spring Security](https://img.shields.io/badge/Spring_Security-6DB33F?style=for-the-badge&logo=springsecurity&logoColor=white)

### 🧠 AI 서버

![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI_API-412991?style=for-the-badge&logo=openai&logoColor=white)
![Whisper](https://img.shields.io/badge/Faster--Whisper-412991?style=for-the-badge&logoColor=white)

### 🖥️ Frontend

![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript_5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand_5-443E38?style=for-the-badge&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router_7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)
![Lightweight Charts](https://img.shields.io/badge/Lightweight_Charts-2962FF?style=for-the-badge&logoColor=white)
![STOMP.js](https://img.shields.io/badge/STOMP.js-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_7-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)

### 🔧 Environment

![GitLab](https://img.shields.io/badge/GitLab-FC6D26?style=for-the-badge&logo=gitlab&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger_UI-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)

### 💬 Communication

![Jira](https://img.shields.io/badge/Jira-0052CC?style=for-the-badge&logo=jira&logoColor=white)
![Notion](https://img.shields.io/badge/Notion-000000?style=for-the-badge&logo=notion&logoColor=white)

</div>

<br>
<br>

---

<a id="시스템-아키텍처"></a>
<div align="center">

## 🗃️ 시스템 아키텍처

</div>

<br>

![system architecture](docs/images/system.png)

<br>
<br>

---

<a id="erd"></a>
<div align="center">

## 🗺️ ERD

<br>

</div>

![ERD](docs/images/ERD.png)

<br>
<br><br>
<br>

---

<div align="center">

<br>

### 라이센스

<br>

SSAFY(삼성 청년 소프트웨어 아카데미) 14기 특화 프로젝트

**S14P21C101 Z멋대로**

</div>

<br>
<br>

---

**마지막 업데이트**: 2026-04-03
