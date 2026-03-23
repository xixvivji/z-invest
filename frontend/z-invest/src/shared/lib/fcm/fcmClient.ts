import { deleteToken, getToken, onMessage } from "firebase/messaging";
import { deletePushToken, registerPushToken } from "@/shared/api/notifications";
import {
  firebaseEnvReady,
  firebaseVapidKey,
  getFirebaseMessagingSafe,
  getFirebaseServiceWorkerUrl,
} from "./firebase";

let cachedToken: string | null = null;

export async function ensureFcmRegisteredSilently() {
  if (!firebaseEnvReady || Notification.permission !== "granted") {
    return null;
  }
  return registerFcmToken();
}

export async function requestFcmPermissionAndRegister() {
  if (!firebaseEnvReady) {
    throw new Error("푸시 알림 설정이 아직 완료되지 않았습니다.");
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("브라우저 알림 권한이 허용되지 않았습니다.");
  }

  return registerFcmToken();
}

async function registerFcmToken() {
  const messaging = await getFirebaseMessagingSafe();
  if (!messaging) {
    throw new Error("이 브라우저에서는 푸시 알림을 사용할 수 없습니다.");
  }

  const registration = await navigator.serviceWorker.register(getFirebaseServiceWorkerUrl(), {
    scope: "/",
  });
  const token = await getToken(messaging, {
    vapidKey: firebaseVapidKey,
    serviceWorkerRegistration: registration,
  });

  if (!token) {
    throw new Error("푸시 알림 토큰을 발급하지 못했습니다.");
  }

  cachedToken = token;
  await registerPushToken({ token, deviceType: "PWA" });
  return token;
}

export async function unregisterFcmToken() {
  const messaging = await getFirebaseMessagingSafe();
  if (!messaging) {
    return;
  }

  if (!cachedToken) {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      cachedToken = await getToken(messaging, {
        vapidKey: firebaseVapidKey,
        serviceWorkerRegistration: registration,
      });
    } catch {
      cachedToken = null;
    }
  }

  if (cachedToken) {
    await deletePushToken(cachedToken).catch(() => undefined);
  }
  await deleteToken(messaging).catch(() => undefined);
  cachedToken = null;
}

export async function bindForegroundMessageListener(
  callback: (payload: { title: string; body: string; link: string }) => void,
) {
  const messaging = await getFirebaseMessagingSafe();
  if (!messaging) {
    return () => undefined;
  }

  return onMessage(messaging, (payload) => {
    callback({
      title: payload.notification?.title || payload.data?.title || "새 알림",
      body: payload.notification?.body || payload.data?.body || "",
      link: payload.fcmOptions?.link || payload.data?.link || "/",
    });
  });
}
