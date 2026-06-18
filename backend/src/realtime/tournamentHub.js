const rooms = new Map();

function sanitizeRoomId(value) {
  const roomId = String(value || "worldcup-lobby").trim().toLowerCase();
  return roomId || "worldcup-lobby";
}

function sanitizePlayerName(value) {
  return String(value || "Invite").trim().slice(0, 40) || "Invite";
}

function getRoomPlayers(roomId) {
  const room = rooms.get(roomId);
  if (!room) {
    return [];
  }

  return [...room.values()]
    .sort((left, right) => {
      if ((right.score || 0) !== (left.score || 0)) {
        return (right.score || 0) - (left.score || 0);
      }
      return left.joinedAt - right.joinedAt;
    })
    .map(({ socketId, ...player }) => player);
}

function emitRoomState(io, roomId) {
  const players = getRoomPlayers(roomId);
  io.to(roomId).emit("tournament:state", {
    roomId,
    players,
    onlineCount: players.length,
    updatedAt: new Date().toISOString()
  });
}

function upsertPlayer(roomId, socketId, payload = {}) {
  const room = rooms.get(roomId) || new Map();
  const previous = room.get(socketId);
  room.set(socketId, {
    socketId,
    playerName: sanitizePlayerName(payload.playerName || previous?.playerName),
    countryCode: String(payload.countryCode || previous?.countryCode || "").trim().toUpperCase().slice(0, 3),
    score: Number(payload.score || previous?.score || 0),
    levelReached: Number(payload.levelReached || previous?.levelReached || 1),
    joinedAt: previous?.joinedAt || Date.now()
  });
  rooms.set(roomId, room);
}

function removePlayer(roomId, socketId) {
  const room = rooms.get(roomId);
  if (!room) {
    return;
  }

  room.delete(socketId);
  if (room.size === 0) {
    rooms.delete(roomId);
  }
}

export function registerTournamentRealtime(io) {
  io.on("connection", (socket) => {
    let currentRoomId = null;

    socket.on("tournament:join", (payload = {}) => {
      const nextRoomId = sanitizeRoomId(payload.roomId);

      if (currentRoomId && currentRoomId !== nextRoomId) {
        socket.leave(currentRoomId);
        removePlayer(currentRoomId, socket.id);
        emitRoomState(io, currentRoomId);
      }

      currentRoomId = nextRoomId;
      socket.join(nextRoomId);
      upsertPlayer(nextRoomId, socket.id, payload);
      emitRoomState(io, nextRoomId);
    });

    socket.on("tournament:score:update", (payload = {}) => {
      if (!currentRoomId) {
        return;
      }

      upsertPlayer(currentRoomId, socket.id, payload);
      emitRoomState(io, currentRoomId);
    });

    socket.on("tournament:leave", () => {
      if (!currentRoomId) {
        return;
      }

      socket.leave(currentRoomId);
      removePlayer(currentRoomId, socket.id);
      emitRoomState(io, currentRoomId);
      currentRoomId = null;
    });

    socket.on("disconnect", () => {
      if (!currentRoomId) {
        return;
      }

      removePlayer(currentRoomId, socket.id);
      emitRoomState(io, currentRoomId);
    });
  });
}