/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/pages/WorldCupPage.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import MahjongBoard from "../components/MahjongBoard.jsx";
import CountryFlag from "../components/CountryFlag.jsx";
import { WORLD_CUP_COUNTRIES, findCountryByCode, normalizeCountryCode } from "../data/worldCupCountries.js";
import { apiFetch } from "../services/api.js";
import { getTournamentSocket } from "../services/tournamentSocket.js";

const WC_PUBLIC_LOBBY = "worldcup-lobby";

function sanitizeRoomId(value) {
  const clean = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 40);
  return clean || WC_PUBLIC_LOBBY;
}

function generateWcRoomCode() {
  const seed = Math.random().toString(36).slice(2, 8);
  return `wc-${seed}`;
}

function readStoredWcRoomId() {
  return sanitizeRoomId(localStorage.getItem("mmw_wc_room") || WC_PUBLIC_LOBBY);
}

function getStoredCountryCode() {
  const value = localStorage.getItem("mmw_worldcup_country") || "";
  return String(value).toUpperCase();
}

function getStoredRegistration() {
  try {
    return JSON.parse(localStorage.getItem("mmw_worldcup_registration") || "null");
  } catch {
    return null;
  }
}

function buildLocalRegistrationRow(registration) {
  const countryCode = normalizeCountryCode(registration?.countryCode);
  if (!countryCode) {
    return null;
  }

  return {
    id: `local-${countryCode}`,
    country_code: countryCode,
    country_name: findCountryByCode(countryCode)?.name || countryCode,
    username: "Inscription locale",
    source: "local",
    updated_at: registration.joinedAt || null,
    created_at: registration.joinedAt || null
  };
}

export default function WorldCupPage() {
  const [countryCode, setCountryCode] = useState(() => normalizeCountryCode(getStoredCountryCode()));
  const [registeredTeamCode, setRegisteredTeamCode] = useState(() => normalizeCountryCode(getStoredRegistration()?.countryCode || getStoredCountryCode()));
  const [registrations, setRegistrations] = useState([]);
  const [registrationStatus, setRegistrationStatus] = useState("");
  const isAuthenticated = Boolean(localStorage.getItem("mmw_token"));
  const [wcRoomDraft, setWcRoomDraft] = useState(() => readStoredWcRoomId());
  const [activeWcRoom, setActiveWcRoom] = useState(() => readStoredWcRoomId());
  const [roomMessage, setRoomMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [wcLobby, setWcLobby] = useState({ connected: false, onlineCount: 0, players: [] });
  const [wcBoardScore, setWcBoardScore] = useState(0);
  const [wcBoardLevel, setWcBoardLevel] = useState(1);
  const wcScoreRef = useRef(0);
  const wcLevelRef = useRef(1);

  useEffect(() => { wcScoreRef.current = wcBoardScore; }, [wcBoardScore]);
  useEffect(() => { wcLevelRef.current = wcBoardLevel; }, [wcBoardLevel]);
  const selectedCountry = useMemo(() => findCountryByCode(countryCode), [countryCode]);
  const registeredTeam = useMemo(() => findCountryByCode(registeredTeamCode), [registeredTeamCode]);
  const localRegistration = useMemo(() => getStoredRegistration(), [registeredTeamCode]);
  const countryCounters = useMemo(() => {
    const counts = new Map();
    for (const row of registrations) {
      const code = String(row.country_code || "").toUpperCase();
      if (!code) continue;
      counts.set(code, (counts.get(code) || 0) + 1);
    }

    return [...counts.entries()]
      .map(([countryCode, total]) => ({
        countryCode,
        total,
        country: findCountryByCode(countryCode)
      }))
      .sort((a, b) => b.total - a.total || a.countryCode.localeCompare(b.countryCode));
  }, [registrations]);

  const boardThemeVars = selectedCountry
    ? {
        "--wc-primary": selectedCountry.colors.primary,
        "--wc-secondary": selectedCountry.colors.secondary,
        "--wc-accent": selectedCountry.colors.accent,
        "--wc-text": selectedCountry.colors.text
      }
    : undefined;

  function handleJoinEvent(event) {
    event.preventDefault();
    if (!countryCode) {
      return;
    }

    const nextRegistration = { countryCode, joinedAt: new Date().toISOString() };
    localStorage.setItem("mmw_worldcup_country", countryCode);
    localStorage.setItem(
      "mmw_worldcup_registration",
      JSON.stringify(nextRegistration)
    );
    setRegisteredTeamCode(countryCode);
    setRegistrations((prev) => {
      const backendRows = prev.filter((item) => item.source !== "local");
      const localRow = buildLocalRegistrationRow(nextRegistration);
      return localRow ? [localRow, ...backendRows] : backendRows;
    });

    const token = localStorage.getItem("mmw_token");
    if (!token) {
      setRegistrationStatus("Inscription locale enregistree. Connecte-toi pour la synchroniser dans le tableau backend et apparaitre dans le classement connecte.");
      return;
    }

    apiFetch("/games/worldcup/register", {
      method: "POST",
      body: JSON.stringify({
        countryCode,
        countryName: findCountryByCode(countryCode)?.name || countryCode
      })
    })
      .then(() => {
        setRegistrationStatus("Inscription World Cup synchronisee avec succes.");
        return apiFetch("/games/worldcup/registrations");
      })
      .then((data) => {
        setRegistrations(Array.isArray(data) ? data : []);
      })
      .catch((error) => {
        setRegistrationStatus(error.message || "Synchronisation backend indisponible pour l'instant.");
      });
  }

  useEffect(() => {
    let active = true;

    async function loadRegistrations() {
      try {
        const data = await apiFetch("/games/worldcup/registrations");
        if (!active) {
          return;
        }

        const backendRows = Array.isArray(data) ? data : [];
        const localRow = buildLocalRegistrationRow(getStoredRegistration());
        const hasEquivalentBackend = localRow && backendRows.some((row) => row.country_code === localRow.country_code && row.username);
        setRegistrations(localRow && !hasEquivalentBackend ? [localRow, ...backendRows] : backendRows);
        setRegistrationStatus("");
      } catch {
        if (!active) {
          return;
        }

        const localRow = buildLocalRegistrationRow(getStoredRegistration());
        setRegistrations(localRow ? [localRow] : []);
        setRegistrationStatus("Tableau backend indisponible: affichage des inscriptions locales seulement.");
      }
    }

    loadRegistrations();

    return () => {
      active = false;
    };
  }, []);

  function applyWcRoomChange(nextRoomId) {
    const sanitized = sanitizeRoomId(nextRoomId);
    localStorage.setItem("mmw_wc_room", sanitized);
    setWcRoomDraft(sanitized);
    setActiveWcRoom(sanitized);
  }

  function createWcPrivateRoom() {
    const next = generateWcRoomCode();
    applyWcRoomChange(next);
    setRoomMessage(`Salle privee WorldCup creee: ${next}. Partage ce code a tes amis.`);
    setCopied(false);
  }

  function joinWcRoomFromDraft(event) {
    event.preventDefault();
    applyWcRoomChange(wcRoomDraft);
    setRoomMessage(`Connexion a la salle WorldCup ${sanitizeRoomId(wcRoomDraft)}...`);
  }

  function useWcPublicLobby() {
    applyWcRoomChange(WC_PUBLIC_LOBBY);
    setRoomMessage("Retour dans le salon WorldCup public.");
  }

  function copyRoomCode() {
    navigator.clipboard.writeText(activeWcRoom).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      setRoomMessage(`Code de la salle: ${activeWcRoom}`);
    });
  }

  const wcIdentity = useMemo(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("mmw_user") || "null");
      return {
        playerName: storedUser?.username || storedUser?.email || "Invite",
        countryCode: countryCode || ""
      };
    } catch {
      return { playerName: "Invite", countryCode: "" };
    }
  }, [countryCode]);

  useEffect(() => {
    const socket = getTournamentSocket();

    function handleConnect() {
      setWcLobby((prev) => ({ ...prev, connected: true }));
      socket.emit("tournament:join", {
        roomId: activeWcRoom,
        playerName: wcIdentity.playerName,
        countryCode: wcIdentity.countryCode,
        score: wcScoreRef.current,
        levelReached: wcLevelRef.current
      });
    }

    function handleDisconnect() {
      setWcLobby((prev) => ({ ...prev, connected: false }));
    }

    function handleState(nextState) {
      setWcLobby({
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
      socket.emit("tournament:leave", { roomId: activeWcRoom });
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("tournament:state", handleState);
    };
  }, [activeWcRoom, wcIdentity.countryCode, wcIdentity.playerName]);

  useEffect(() => {
    const socket = getTournamentSocket();
    if (!socket.connected) {
      return;
    }

    socket.emit("tournament:score:update", {
      playerName: wcIdentity.playerName,
      countryCode: wcIdentity.countryCode,
      score: wcBoardScore,
      levelReached: wcBoardLevel
    });
  }, [wcBoardLevel, wcBoardScore, wcIdentity.countryCode, wcIdentity.playerName]);

  return (
    <section className="space-y-4 worldcup-page-shell">
      <article className="card worldcup-hero">
        <p className="worldcup-kicker">Special Mondial</p>
        <h1 className="section-title">Inscris ton pays et joue sous ses couleurs</h1>
        <p className="status-text">
          Nouveau mode evenement: tu t&apos;inscris avec un pays du Mondial (au lieu d&apos;un surnom),
          tu joues en theme drapeau, et tu vises le podium special nations.
        </p>

        {!isAuthenticated && (
          <div className="rounded-2xl border border-amber-800/20 bg-white/70 p-3">
            <p className="font-semibold text-amber-950">Compte tournoi</p>
            <p className="status-text text-sm">
              En mode invite, ton inscription est locale. Connecte-toi ou cree un compte pour participer au classement mondial des joueurs connectes.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Link to="/auth" className="btn-primary">Se connecter</Link>
              <Link to="/auth" className="btn-ghost">Creer un compte</Link>
            </div>
          </div>
        )}

        <form className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end" onSubmit={handleJoinEvent}>
          <label className="grid gap-1 text-sm font-semibold text-amber-950" htmlFor="worldcup-country">
            Choisir un pays participant
            <select
              id="worldcup-country"
              className="input-field"
              value={countryCode}
              onChange={(event) => setCountryCode(event.target.value)}
              required
            >
              <option value="">Selectionner un pays</option>
              {WORLD_CUP_COUNTRIES.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
          </label>

          <button className="btn-primary" type="submit" disabled={!countryCode}>
            S&apos;inscrire a l&apos;evenement
          </button>
        </form>

        {selectedCountry && (
          <div className="worldcup-team-sheet" style={boardThemeVars}>
            <div className="worldcup-country-banner">
              <CountryFlag country={selectedCountry} size={34} className="shadow-sm" />
              <div>
                <p className="font-semibold">Equipe en lice: {selectedCountry.name}</p>
                <p className="text-sm opacity-85">{selectedCountry.slogan}</p>
                <p className="text-sm opacity-80">{selectedCountry.theme?.description || `Selection nationale de ${selectedCountry.name} en mode drapeau.`}</p>
              </div>
            </div>

            <div className="worldcup-team-grid">
              <div className="worldcup-team-card">
                <p className="worldcup-team-label">Nom d&apos;inscription</p>
                <p className="worldcup-team-value"><CountryFlag country={selectedCountry} size={20} /> {selectedCountry.name}</p>
              </div>
              <div className="worldcup-team-card">
                <p className="worldcup-team-label">Maillot domicile</p>
                <p className="worldcup-team-value worldcup-kit-value">
                  <span className="worldcup-kit-dot" style={{ backgroundColor: selectedCountry.colors.primary }} aria-hidden="true" />
                  {selectedCountry.jersey.home}
                </p>
              </div>
              <div className="worldcup-team-card">
                <p className="worldcup-team-label">Maillot exterieur</p>
                <p className="worldcup-team-value worldcup-kit-value">
                  <span className="worldcup-kit-dot" style={{ backgroundColor: selectedCountry.colors.secondary }} aria-hidden="true" />
                  {selectedCountry.jersey.away}
                </p>
              </div>
              <div className="worldcup-team-card">
                <p className="worldcup-team-label">Accent visuel</p>
                <p className="worldcup-team-value worldcup-kit-value">
                  <span className="worldcup-kit-dot" style={{ backgroundColor: selectedCountry.colors.accent }} aria-hidden="true" />
                  {selectedCountry.jersey.accent}
                </p>
              </div>
            </div>

            <div className="worldcup-kit-bar" aria-hidden="true">
              <span style={{ backgroundColor: selectedCountry.colors.primary }} />
              <span style={{ backgroundColor: selectedCountry.colors.secondary }} />
              <span style={{ backgroundColor: selectedCountry.colors.accent }} />
            </div>
          </div>
        )}

        {registeredTeam && (
          <div className="worldcup-registration-status">
            <p className="font-semibold">Inscription active</p>
            <p className="text-sm">Tu representes actuellement <CountryFlag country={registeredTeam} size={18} /> {registeredTeam.name} sur le podium special nations.</p>
          </div>
        )}

        <div className="worldcup-registrations-board">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title text-xl" style={{ color: "var(--wc-primary)" }}>Inscrits a l&apos;evenement</h2>
            <span className="worldcup-mini-chip">{registrations.length} inscrit(s)</span>
          </div>
          {countryCounters.length > 0 && (
            <div className="worldcup-country-counters">
              {countryCounters.map((item) => (
                <span key={item.countryCode} className="worldcup-counter-chip">
                  <CountryFlag country={item.country} code={item.countryCode} size={16} /> {item.country?.name || item.countryCode}: {item.total}
                </span>
              ))}
            </div>
          )}
          {registrationStatus && <p className="status-text text-sm">{registrationStatus}</p>}
          {registrations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="worldcup-data-table min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-amber-800/20">
                    <th className="py-2">Pays</th>
                    <th className="py-2">Compteur pays</th>
                    <th className="py-2">Inscrit</th>
                    <th className="py-2">Source</th>
                    <th className="py-2">Maj</th>
                  </tr>
                </thead>
                <tbody>
                  {registrations.map((row, index) => {
                    const country = findCountryByCode(row.country_code);
                    return (
                      <tr key={`${row.id || row.username || row.country_code}-${index}`} className="border-b border-amber-900/10">
                        <td className="py-2"><CountryFlag country={country} code={row.country_code} size={18} /> {country?.name || row.country_name || row.country_code}</td>
                        <td className="py-2">{countryCounters.find((item) => item.countryCode === String(row.country_code || "").toUpperCase())?.total || 1}</td>
                        <td className="py-2">{row.username || row.email || "Joueur connecte"}</td>
                        <td className="py-2">{row.source || "backend"}</td>
                        <td className="py-2">{row.updated_at ? new Date(row.updated_at).toLocaleDateString("fr-FR") : "-"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="status-text text-sm">Aucune inscription disponible pour le moment.</p>
          )}
        </div>

        <div className="flex flex-wrap gap-2 text-sm">
          <Link to="/leaderboard?scope=worldcup" className="btn-gold">Voir le podium Mondial</Link>
          <Link to="/profile?event=worldcup" className="btn-ghost">Inviter des adversaires</Link>
        </div>
      </article>

      <article className="card">
        <h2 className="section-title">Salle WorldCup privee</h2>
        <p className="status-text text-sm">
          Cree une salle privee et partage le code a tes amis pour jouer ensemble en mode Mondial.
          Presence: {wcLobby.connected ? "connecte" : "hors ligne"} — {wcLobby.onlineCount} joueur(s).
        </p>

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <form className="grid gap-2" onSubmit={joinWcRoomFromDraft}>
            <label className="text-sm font-semibold text-amber-950" htmlFor="wc-room-code">
              Code de la salle WorldCup
            </label>
            <input
              id="wc-room-code"
              className="input-field"
              value={wcRoomDraft}
              onChange={(event) => setWcRoomDraft(event.target.value)}
              placeholder="ex: wc-abc123"
            />
            <div className="flex flex-wrap gap-2">
              <button className="btn-primary" type="submit">Rejoindre</button>
              <button className="btn-ghost" type="button" onClick={createWcPrivateRoom}>Creer une salle</button>
              <button className="btn-ghost" type="button" onClick={useWcPublicLobby}>Salon public</button>
            </div>
          </form>

          <div className="worldcup-room-active rounded-2xl border border-amber-800/20 bg-amber-50/70 p-3">
            <p className="font-semibold text-amber-950">Salle active</p>
            <p className="status-text mt-1 text-sm">
              Code: <strong>{activeWcRoom}</strong>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button className="btn-ghost" type="button" onClick={copyRoomCode}>
                {copied ? "Copie !" : "Copier le code"}
              </button>
            </div>
            {roomMessage && <p className="status-text mt-2 text-sm">{roomMessage}</p>}
          </div>
        </div>

        {wcLobby.players.length > 0 && (
          <div className="mt-3 overflow-x-auto">
            <table className="worldcup-room-table w-full text-left text-sm">
              <thead>
                <tr className="border-b border-amber-200">
                  <th className="py-2">Joueur</th>
                  <th className="py-2">Pays</th>
                  <th className="py-2">Score</th>
                  <th className="py-2">Niveau</th>
                </tr>
              </thead>
              <tbody>
                {wcLobby.players.map((player) => (
                  <tr key={`${player.playerName}-${player.joinedAt}`} className="border-b border-amber-100">
                    <td className="py-2">{player.playerName}</td>
                    <td className="py-2">{player.countryCode || "-"}</td>
                    <td className="py-2">{player.score || 0}</td>
                    <td className="py-2">{player.levelReached || 1}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>

      {!selectedCountry && (
        <article className="card">
          <p className="status-text">Selectionne un pays pour lancer la partie speciale Mondial.</p>
        </article>
      )}

      {selectedCountry && (
        <MahjongBoard
          gameMode={`wc_${selectedCountry.code}`}
          theme="worldcup"
          country={selectedCountry}
          themeVars={boardThemeVars}
          onTournamentProgress={({ score, level }) => {
            setWcBoardScore(Number(score || 0));
            setWcBoardLevel(Number(level || 1));
          }}
        />
      )}
    </section>
  );
}
