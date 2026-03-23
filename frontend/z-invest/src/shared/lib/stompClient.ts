import { Client } from "@stomp/stompjs";

const apiBase = import.meta.env.VITE_API_BASE_URL || "/api";
const wsUrl =
  apiBase
    .replace(/^https/, "wss")
    .replace(/^http/, "ws")
    .replace(/\/api$/, "") + "/ws";

const connectCallbacks = new Set<() => void>();

export const stompClient = new Client({
  brokerURL: wsUrl,
  reconnectDelay: 3000,
});

stompClient.onConnect = () => {
  connectCallbacks.forEach((cb) => cb());
};

export function addConnectCallback(cb: () => void): void {
  connectCallbacks.add(cb);
}

export function removeConnectCallback(cb: () => void): void {
  connectCallbacks.delete(cb);
}

stompClient.activate();
