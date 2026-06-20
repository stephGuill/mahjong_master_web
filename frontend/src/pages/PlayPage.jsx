/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/pages/PlayPage.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Ecran de jeu: encapsule le moteur Mahjong principal.
import { useEffect, useMemo, useRef, useState } from "react";
import MahjongBoard from "../components/MahjongBoard.jsx";
import { getTournamentSocket } from "../services/tournamentSocket.js";

const PUBLIC_LOBBY_ID = "worldcup-lobby";

const JOY_WHEEL = [
  { label: "Combo jackpot", delta: 150 },
  { label: "Bonus precision", delta: 90 },
  { label: "Boost strategique", delta: 60 }
];

const SHAME_WHEEL = [
  { label: "Malus panique", delta: -120 },
  { label: "Perte de concentration", delta: -80 },
  { label: "Erreur critique", delta: -50 }
];

function sanitizeRoomId(value) {
  const clean = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 40);
  return clean || PUBLIC_LOBBY_ID;
}

function readStoredRoomId() {
  return sanitizeRoomId(localStorage.getItem("mmw_tournament_room") || PUBLIC_LOBBY_ID);
}

function generateSecureRoomCode() {
  const seed = Math.random().toString(36).slice(2, 8);
  return `salle-${seed}`;
}

function readTournamentIdentity() {
  try {
    const storedUser = JSON.parse(localStorage.getItem("mmw_user") || "null");
    const playerName = storedUser?.username || storedUser?.email || "Invite";
    const countryCode = String(localStorage.getItem("mmw_worldcup_country") || "").toUpperCase();
    return { playerName, countryCode };
  } catch {
    return { playerName: "Invite", countryCode: "" };
  }
}

/**
 * Page de jeu principal.
 * @returns {JSX.Element}
 */
export default function PlayPage() {
  const identity = useMemo(() => readTournamentIdentity(), []);
  const [roomDraft, setRoomDraft] = useState(() => readStoredRoomId());
  const [activeRoomId, setActiveRoomId] = useState(() => readStoredRoomId());
  const [boardScore, setBoardScore] = useState(0);
  const [boardLevel, setBoardLevel] = useState(1);
  const [wheelDelta, setWheelDelta] = useState(0);
  const [wheelMessage, setWheelMessage] = useState("");
  const [joySpins, setJoySpins] = useState(0);
  const [shameSpins, setShameSpins] = useState(0);
  const [lobbyState, setLobbyState] = useState({
    connected: false,
    onlineCount: 0,
    players: []
  });
  const liveScore = boardScore + wheelDelta;
  const liveScoreRef = useRef(liveScore);
  const boardLevelRef = useRef(boardLevel);

  useEffect(() => {
    liveScoreRef.current = liveScore;
  }, [liveScore]);

  useEffect(() => {
    boardLevelRef.current = boardLevel;
  }, [boardLevel]);

  function applyRoomChange(nextRoomId) {
    const sanitized = sanitizeRoomId(nextRoomId);
    localStorage.setItem("mmw_tournament_room", sanitized);
    setRoomDraft(sanitized);
    setActiveRoomId(sanitized);
  }

  function usePublicLobby() {
    applyRoomChange(PUBLIC_LOBBY_ID);
    setWheelMessage("Retour dans le salon public du tournoi.");
  }

  function createSecureRoom() {
    const next = generateSecureRoomCode();
    applyRoomChange(next);
    setWheelMessage(`Salle privee active: ${next}. Partage ce code uniquement a tes amis.`);
  }

  function joinRoomFromDraft(event) {
    event.preventDefault();
    applyRoomChange(roomDraft);
    setWheelMessage(`Connexion au salon ${sanitizeRoomId(roomDraft)} en cours...`);
  }

  function spinJoyWheel() {
    const outcome = JOY_WHEEL[Math.floor(Math.random() * JOY_WHEEL.length)];
    setWheelDelta((prev) => prev + outcome.delta);
    setJoySpins((prev) => prev + 1);
    setWheelMessage(`Roue de la joie: ${outcome.label} (+${outcome.delta} score live).`);
  }

  function spinShameWheel() {
    const outcome = SHAME_WHEEL[Math.floor(Math.random() * SHAME_WHEEL.length)];
    setWheelDelta((prev) => prev + outcome.delta);
    setShameSpins((prev) => prev + 1);
    setWheelMessage(`Roue de la honte: ${outcome.label} (${outcome.delta} score live).`);
  }

  useEffect(() => {
    const socket = getTournamentSocket();

    function handleConnect() {
      setLobbyState((prev) => ({ ...prev, connected: true }));
      socket.emit("tournament:join", {
        roomId: activeRoomId,
        playerName: identity.playerName,
        countryCode: identity.countryCode,
        score: liveScoreRef.current,
        levelReached: boardLevelRef.current
      });
    }

    function handleDisconnect() {
      setLobbyState((prev) => ({ ...prev, connected: false }));
    }

    function handleState(nextState) {
      setLobbyState({
        connected: socket.connected,
        onlineCount: nextState?.onlineCount || 0,
        players: Array.isArray(nextState?.players) ? nextState.players : []
      });
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("tournament:state", handleState);

    if (socket.connected) {
      handleConnect();
    }

    return () => {
      socket.emit("tournament:leave", { roomId: activeRoomId });
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("tournament:state", handleState);
    };
  }, [activeRoomId, identity.countryCode, identity.playerName]);

  useEffect(() => {
    const socket = getTournamentSocket();
    if (!socket.connected) {
      return;
    }

    socket.emit("tournament:score:update", {
      playerName: identity.playerName,
      countryCode: identity.countryCode,
      score: liveScore,
      levelReached: boardLevel
    });
  }, [boardLevel, identity.countryCode, identity.playerName, liveScore]);

  return (
    <section className="space-y-4">
      {/* Encadré d'introduction avant le plateau interactif. */}
      <article className="card">
        <h1 className="section-title">Salon de jeu classique</h1>
        <p className="status-text">
          Regles du Mahjong revisite: associe les paires libres, declenche les quiz et depense tes jokers
          pour accelerer ton avance. Le mode Special Mondial est disponible via l&apos;onglet dedie.
        </p>
      </article>
      <article className="card">
        <h2 className="section-title">Salon tournoi multijoueur</h2>
        <p className="status-text">
          Presence temps reel active: {lobbyState.connected ? "connecte" : "hors ligne"}. Joueurs en ligne: {lobbyState.onlineCount}.
        </p>

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <form className="grid gap-2" onSubmit={joinRoomFromDraft}>
            <label className="text-sm font-semibold text-amber-950" htmlFor="tournament-room-code">
              Salle securisee (code prive)
            </label>
            <input
              id="tournament-room-code"
              className="input-field"
              value={roomDraft}
              onChange={(event) => setRoomDraft(event.target.value)}
              placeholder="ex: salle-abc123"
            />
            <div className="flex flex-wrap gap-2">
              <button className="btn-primary" type="submit">Rejoindre la salle</button>
              <button className="btn-ghost" type="button" onClick={createSecureRoom}>Creer une salle</button>
              <button className="btn-ghost" type="button" onClick={usePublicLobby}>Salon public</button>
            </div>
          </form>

          <div className="rounded-2xl border border-amber-800/20 bg-amber-50/70 p-3">
            <p className="font-semibold text-amber-950">Roue du tournoi</p>
            <p className="status-text text-sm">
              Salle active: <strong>{activeRoomId}</strong>. Score live: <strong>{liveScore}</strong> (base {boardScore}, roue {wheelDelta >= 0 ? `+${wheelDelta}` : wheelDelta}).
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button className="btn-gold" type="button" onClick={spinJoyWheel}>Roue de la joie ({joySpins})</button>
              <button className="btn-ghost" type="button" onClick={spinShameWheel}>Roue de la honte ({shameSpins})</button>
            </div>
            {wheelMessage && <p className="status-text mt-2 text-sm">{wheelMessage}</p>}
          </div>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="tournament-room-table w-full text-left text-sm">
            <thead>
              <tr className="tournament-room-head border-b border-amber-200">
                <th className="py-2">Joueur</th>
                <th className="py-2">Pays</th>
                <th className="py-2">Score live</th>
                <th className="py-2">Niveau</th>
              </tr>
            </thead>
            <tbody>
              {lobbyState.players.length > 0 ? (
                lobbyState.players.map((player) => (
                  <tr key={`${player.playerName}-${player.joinedAt}`} className="border-b border-amber-100">
                    <td className="py-2">{player.playerName}</td>
                    <td className="py-2">{player.countryCode || "-"}</td>
                    <td className="py-2">{player.score || 0}</td>
                    <td className="py-2">{player.levelReached || 1}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="py-2 text-slate-500" colSpan="4">Aucun joueur connecte pour le moment.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </article>
      <MahjongBoard
        onTournamentProgress={({ score, level }) => {
          setBoardScore(Number(score || 0));
          setBoardLevel(Number(level || 1));
        }}
      />
    </section>
  );
}
