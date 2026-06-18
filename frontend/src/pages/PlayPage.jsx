/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/pages/PlayPage.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Ecran de jeu: encapsule le moteur Mahjong principal.
import { useEffect, useMemo, useState } from "react";
import MahjongBoard from "../components/MahjongBoard.jsx";
import { getTournamentSocket } from "../services/tournamentSocket.js";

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
  const [lobbyState, setLobbyState] = useState({
    connected: false,
    onlineCount: 0,
    players: []
  });

  useEffect(() => {
    const socket = getTournamentSocket();

    function handleConnect() {
      setLobbyState((prev) => ({ ...prev, connected: true }));
      socket.emit("tournament:join", {
        roomId: "worldcup-lobby",
        playerName: identity.playerName,
        countryCode: identity.countryCode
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
      socket.emit("tournament:leave");
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("tournament:state", handleState);
    };
  }, [identity.countryCode, identity.playerName]);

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
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-amber-200 text-amber-900">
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
      <MahjongBoard />
    </section>
  );
}
