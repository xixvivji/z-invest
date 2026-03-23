import { Client } from "@stomp/stompjs";

const apiBase = import.meta.env.VITE_API_BASE_URL || "/api";
const wsUrl =
  apiBase
    .replace(/^https/, "wss")
    .replace(/^http/, "ws")
    .replace(/\/api$/, "") + "/ws";

export const stompClient = new Client({
  brokerURL: wsUrl,
  reconnectDelay: 3000,
});

stompClient.activate();
