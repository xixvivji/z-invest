# Manifest, Service Worker 기초 구현 코드

## 1. `manifest.json`

앱의 이름, 아이콘, 테마 색상 등 외형적인 정보를 브라우저에 전달.

프로젝트 루트 디렉토리에 생성.

```json
{
  "short_name": "MyPWA",
  "name": "My Progressive Web App",
  "icons": [
    {
      "src": "/images/icon-192.png",
      "type": "image/png",
      "sizes": "192x192"
    },
    {
      "src": "/images/icon-512.png",
      "type": "image/png",
      "sizes": "512x512"
    }
  ],
  "start_url": "/",
  "background_color": "#ffffff",
  "display": "standalone",
  "theme_color": "#000000",
  "description": "PWA 기초 구현 예제입니다."
}
```

`display: standalone`

- 상단 주소창을 없애고 네이티브 앱처럼 보이게 함

`start_url`

- 앱 실행 시 처음 보여줄 페이지

---

## 2. `sw.js`

서비스 워커는 네트워크 요청을 가로채고 캐싱을 관리함.

프로젝트 루트 디렉토리에 생성.

```javascript
const CACHE_NAME = "v1_cache";
const urlsToCache = ["/", "/index.html", "/css/style.css", "/js/main.js"];

// 1. 설치 단계: 필요한 자원을 캐시에 저장
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("Opened cache");
      return cache.addAll(urlsToCache);
    }),
  );
});

// 2. 요청 가로채기: 네트워크가 안 되면 캐시에서 꺼내옴
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // 캐시에 있으면 반환, 없으면 네트워크 요청
      return response || fetch(event.request);
    }),
  );
});
```

## 3. HTML에서 파일 연결하기

웹페이지의 `<head>` 태그 안에 설정 파일들 등록 필요

```htmml
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <link rel="manifest" href="/manifest.json">
  <meta name="theme-color" content="#000000">
  <title>PWA 시작하기</title>
</head>
<body>
  <h1>내 첫 번째 PWA</h1>

  <script>
    // 2. 서비스 워커 등록 스크립트
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
          .then((reg) => console.log('서비스 워커 등록 성공:', reg.scope))
          .catch((err) => console.log('등록 실패:', err));
      });
    }
  </script>
</body>
</html>
```

## 구현 후 체크리스트 (PWA 확인법)

1. HTTPS 적용: 로컬 테스트 외에 실제 서버에서는 반드시 HTTPS여야 작동.

2. 크롬 개발자 도구(F12):

- Application 탭 -> Manifest: 작성한 정보가 잘 뜨는지 확인.
- Application 탭 -> Service Workers: 활성화(Activated) 상태인지 확인.
- Lighthouse 탭 -> 'PWA' 항목을 체크하고 리포트를 생성해 점수 확인
