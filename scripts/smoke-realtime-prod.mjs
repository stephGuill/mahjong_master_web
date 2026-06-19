import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { io } = require("../frontend/node_modules/socket.io-client");

const endpoint = process.env.REALTIME_ENDPOINT || "https://mahjong-master-api.onrender.com";
const roomId = process.env.REALTIME_ROOM_ID || "worldcup-2026";
const playerName = process.env.REALTIME_PLAYER || "smoke-bot";
const countryCode = (process.env.REALTIME_COUNTRY || "FR").toUpperCase().slice(0, 3);

const timeoutMs = Number(process.env.REALTIME_TIMEOUT_MS || 15000);
const socket = io(endpoint, {
  transports: ["websocket", "polling"],
  timeout: timeoutMs
});

const timeout = setTimeout(() => {
  console.error("SMOKE_FAIL timeout waiting for tournament:state");
  process.exit(2);
}, timeoutMs);

socket.on("connect", () => {
  console.log("SMOKE_CONNECTED", socket.id);
  socket.emit("tournament:join", {
    roomId,
    playerName,
    countryCode
  });
});

socket.on("tournament:state", (state) => {
  const players = Array.isArray(state?.players) ? state.players : [];
  console.log(
    "SMOKE_OK",
    JSON.stringify(
      {
        endpoint,
        roomId: state?.roomId,
        onlineCount: Number(state?.onlineCount || 0),
        samplePlayers: players.slice(0, 3)
      },
      null,
      2
    )
  );

  socket.emit("tournament:leave");
  clearTimeout(timeout);
  socket.close();
  process.exit(0);
});

socket.on("connect_error", (error) => {
  console.error("SMOKE_FAIL connect_error", error?.message || error);
  clearTimeout(timeout);
  process.exit(1);
});
