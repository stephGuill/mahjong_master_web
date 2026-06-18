import { io } from "socket.io-client";

let socket;

function getRealtimeBaseUrl() {
  const apiUrl = import.meta.env.VITE_API_URL || "/api";

  if (apiUrl.startsWith("http://") || apiUrl.startsWith("https://")) {
    return apiUrl.replace(/\/api\/?$/, "");
  }

  return window.location.origin;
}

export function getTournamentSocket() {
  if (!socket) {
    socket = io(getRealtimeBaseUrl(), {
      transports: ["websocket", "polling"]
    });
  }

  return socket;
}