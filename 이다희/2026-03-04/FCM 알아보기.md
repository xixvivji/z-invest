# FCM (Firebase Cloud Messaging) 이란?

Firebase Cloud Messaging(FCM)은 메시지를 안정적으로 전송할 수 있는 크로스 플랫폼 메시징 솔루션

구글의 무료 푸시 알림 서비스
앱(안드로이드, iOS, 웹)에 푸시 알림을 보내는 기능을 제공

## 주요 기능

### 1️⃣ 푸시 알림 전송

- 앱이 꺼져 있어도 알림 가능

- 백그라운드에서도 동작

### 2️⃣ 데이터 메시지 전송

- 화면에 알림 없이

- 앱 내부 로직만 실행 가능

#### ⭐ 메시지 종류

| 구분                 | 설명              | 사용 예          |
| -------------------- | ----------------- | ---------------- |
| Notification Message | 알림 UI 자동 표시 | 이벤트 알림      |
| Data Message         | 앱이 직접 처리    | 실시간 가격 반영 |
| Mixed Message        | 둘 다 포함        | 알림 + 내부 처리 |

## FCM 구조

서버 → FCM 서버 → 사용자 디바이스

1️⃣ 사용자 앱 설치

→ FCM이 디바이스 토큰 발급

2️⃣ 그 토큰을 서버에 저장

→ DB에 user_id + fcm_token 저장

3️⃣ 서버에서 특정 사용자에게 알림 요청

→ 해당 토큰으로 메시지 전송

## FCM의 장점

- 무료

- 대량 전송 가능

- 안드로이드 / iOS / 웹 모두 지원

- Firebase와 통합 쉬움

#### ⭐ FCM 주의 사항

- 토큰 관리 중요 (로그아웃 시 삭제)

- iOS는 APNs 연동 필요

- 너무 많이 보내면 알림 피로도 증가

## 참고 문서

[Firebase Cloud Messaging](https://firebase.google.com/docs/cloud-messaging?hl=ko)

[[Firebase] FCM에 대해서 알아보자. 🔔](https://donghun.dev/Firebase-Cloud-Messaging)
