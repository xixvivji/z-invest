import { deleteToken, getToken, onMessage } from "firebase/messaging";
import { deletePushToken, registerPushToken } from "@/shared/api/notifications";
import {
  firebaseEnvReady,
  firebaseVapidKey,
  getFirebaseMessagingSafe,
  getFirebaseServiceWorkerUrl,
} from "./firebase";

let cachedToken: string | null = null;
let registerPromise: Promise<string> | null = null;

function ensureBrowserPushSupported() {
  if (typeof window === "undefined") {
    throw new Error("브라우저 환경에서만 푸시 알림을 사용할 수 있습니다.");
  }

  if (!("serviceWorker" in navigator)) {
    throw new Error("이 브라우저는 서비스 워커를 지원하지 않습니다.");
  }

  if (!("Notification" in window)) {
    throw new Error("이 브라우저는 알림 기능을 지원하지 않습니다.");
  }
}

async function waitForActiveServiceWorker(
  registration: ServiceWorkerRegistration,
) {
  if (registration.active) {
    return registration;
  }

  await navigator.serviceWorker.ready;
  await registration.update().catch(() => undefined);

  if (registration.active) {
    return registration;
  }

  const registrationByScope = await navigator.serviceWorker.getRegistration("/");
  if (registrationByScope?.active) {
    return registrationByScope;
  }

  throw new Error(
    "서비스 워커가 아직 활성화되지 않았습니다. 페이지를 새로고침한 뒤 다시 시도해 주세요.",
  );
}

function toReadablePushError(error: unknown) {
  if (error instanceof Error) {
    if (error.message.includes("no active Service Worker")) {
      return "서비스 워커가 아직 활성화되지 않았습니다. 페이지를 새로고침한 뒤 다시 시도해 주세요.";
    }

    if (error.message.includes("push service")) {
      return "브라우저 푸시 서비스 연결에 실패했습니다. 잠시 후 다시 시도해 주세요.";
    }

    return error.message;
  }

  return "푸시 알림 설정 중 알 수 없는 오류가 발생했습니다.";
}

export async function ensureFcmRegisteredSilently() {
  if (!firebaseEnvReady || Notification.permission !== "granted") {
    return null;
  }

  try {
    return await registerFcmToken();
  } catch (error) {
    console.debug("[push] silent registration skipped:", toReadablePushError(error));
    return null;
  }
}

export async function requestFcmPermissionAndRegister() {
  ensureBrowserPushSupported();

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
  ensureBrowserPushSupported();

  if (cachedToken) {
    return cachedToken;
  }

  if (registerPromise) {
    return registerPromise;
  }

  registerPromise = (async () => {
    const messaging = await getFirebaseMessagingSafe();
    if (!messaging) {
      throw new Error("현재 브라우저에서는 푸시 알림을 사용할 수 없습니다.");
    }

    const registration = await navigator.serviceWorker.register(
      getFirebaseServiceWorkerUrl(),
      {
        scope: "/",
      },
    );
    const activeRegistration = await waitForActiveServiceWorker(registration);

    const token = await getToken(messaging, {
      vapidKey: firebaseVapidKey,
      serviceWorkerRegistration: activeRegistration,
    });

    if (!token) {
      throw new Error("푸시 토큰을 가져오지 못했습니다.");
    }

    cachedToken = token;
    await registerPushToken({ token, deviceType: "PWA" });
    return token;
  })()
    .catch((error) => {
      throw new Error(toReadablePushError(error));
    })
    .finally(() => {
      registerPromise = null;
    });

  return registerPromise;
}

export async function unregisterFcmToken() {
  const messaging = await getFirebaseMessagingSafe();
  if (!messaging) {
    return;
  }

  if (!cachedToken) {
    try {
      const registration = await navigator.serviceWorker.getRegistration("/");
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
      title: payload.notification?.title || payload.data?.title || "알림",
      body: payload.notification?.body || payload.data?.body || "",
      link: payload.fcmOptions?.link || payload.data?.link || "/",
    });
  });
}
