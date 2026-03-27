/* global importScripts, firebase */

const params = new URLSearchParams(self.location.search);
const firebaseConfig = {
  apiKey: params.get("apiKey") || "",
  authDomain: params.get("authDomain") || "",
  projectId: params.get("projectId") || "",
  storageBucket: params.get("storageBucket") || "",
  messagingSenderId: params.get("messagingSenderId") || "",
  appId: params.get("appId") || "",
};

const ready = Object.values(firebaseConfig).every(Boolean);

if (ready) {
  importScripts("https://www.gstatic.com/firebasejs/11.0.2/firebase-app-compat.js");
  importScripts("https://www.gstatic.com/firebasejs/11.0.2/firebase-messaging-compat.js");

  firebase.initializeApp(firebaseConfig);
  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    const title = payload.notification?.title || payload.data?.title || "새 알림";
    const body = payload.notification?.body || payload.data?.body || "";
    const link = payload.fcmOptions?.link || payload.data?.link || "/";

    self.registration.showNotification(title, {
      body,
      data: { link },
      icon: "/images/Logo.png",
      badge: "/images/Logo.png",
    });
  });
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const rawLink = event.notification?.data?.link || "/";
  let link = rawLink;

  try {
    const normalized = new URL(rawLink, self.location.origin);
    link =
      normalized.origin === self.location.origin
        ? `${normalized.pathname}${normalized.search}${normalized.hash}` || "/"
        : normalized.href;
  } catch {
    link = rawLink.startsWith("/") ? rawLink : `/${rawLink}`;
  }

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ("focus" in client) {
          client.navigate(link);
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(link);
      }
      return undefined;
    }),
  );
});
