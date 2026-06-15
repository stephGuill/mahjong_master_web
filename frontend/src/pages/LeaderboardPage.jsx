/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/pages/LeaderboardPage.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Affiche le podium distant; fallback local si l'API est indisponible.
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CountryFlag from "../components/CountryFlag.jsx";
import { apiFetch } from "../services/api.js";
import { findCountryByCode } from "../data/worldCupCountries.js";

const WORLD_CUP_PACKS = [
  "Gros pack cadeaux (legendaire)",
  "Pack cadeaux medium (elite)",
  "Petit pack cadeaux (challenger)"
];

/**
 * Page podium (classement global API + fallback local).
 * @returns {JSX.Element}
 */
export default function LeaderboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialScope = String(searchParams.get("scope") || "classic").toLowerCase() === "worldcup"
    ? "worldcup"
    : "classic";
  const [scope, setScope] = useState(initialScope);
  const [rows, setRows] = useState([]);
  const [worldCupPlayers, setWorldCupPlayers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLeaderboard() {
      try {
        if (scope === "worldcup") {
          // Chargement podium nations + classement des joueurs connectes.
          const [countries, players] = await Promise.all([
            apiFetch("/leaderboard?scope=worldcup"),
            apiFetch("/leaderboard?scope=worldcup&detail=players&limit=120")
          ]);

          setRows(Array.isArray(countries) ? countries : []);
          setWorldCupPlayers(Array.isArray(players) ? players : []);
        } else {
          // Chargement classement classique.
          const data = await apiFetch(`/leaderboard?scope=${scope}`);
          setRows(Array.isArray(data) ? data : []);
          setWorldCupPlayers([]);
        }

        setError("");
      } catch {
        // Degradation gracieuse: afficher au moins le meilleur score local invite.
        if (scope === "worldcup") {
          const localScore = Number(localStorage.getItem("mmw_best_local_worldcup") || 0);
          const countryCode = String(localStorage.getItem("mmw_worldcup_country") || "UNK").toUpperCase();
          setRows([{ country_code: countryCode, best_score: localScore, level_reached: 1, participants: 1 }]);
          setWorldCupPlayers([]);
        } else {
          const localScore = Number(localStorage.getItem("mmw_best_local") || 0);
          setRows([{ username: "Invite", score: localScore, level_reached: 1 }]);
          setWorldCupPlayers([]);
        }
        setError("API indisponible: affichage du score local uniquement.");
      }
    }

    loadLeaderboard();

    // Rafraichissement reactif quand une sauvegarde de score est emise.
    window.addEventListener("mmw-leaderboard-updated", loadLeaderboard);

    return () => {
      window.removeEventListener("mmw-leaderboard-updated", loadLeaderboard);
    };
  }, [scope]);

  function switchScope(nextScope) {
    setScope(nextScope);
    const nextParams = new URLSearchParams(searchParams);
    if (nextScope === "worldcup") {
      nextParams.set("scope", "worldcup");
    } else {
      nextParams.delete("scope");
    }
    setSearchParams(nextParams, { replace: true });
  }

  const isWorldCup = scope === "worldcup";
  const topThreeWorldCup = isWorldCup ? rows.slice(0, 3) : [];
  const remainingRows = isWorldCup ? rows.slice(3) : rows;

    const podiumOrder = [
      topThreeWorldCup[1] ? { row: topThreeWorldCup[1], rank: 2, heightClass: "podium-col-silver" } : null,
      topThreeWorldCup[0] ? { row: topThreeWorldCup[0], rank: 1, heightClass: "podium-col-gold" } : null,
      topThreeWorldCup[2] ? { row: topThreeWorldCup[2], rank: 3, heightClass: "podium-col-bronze" } : null
    ].filter(Boolean);

  return (
    <section className={`card space-y-4 ${isWorldCup ? "leaderboard-worldcup" : ""}`}>
      <h1 className="section-title">{isWorldCup ? "Podium Special Mondial" : "Classement des champions"}</h1>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={scope === "classic" ? "btn-primary" : "btn-ghost"}
          onClick={() => switchScope("classic")}
        >
          Classement classique
        </button>
        <button
          type="button"
          className={scope === "worldcup" ? "btn-primary" : "btn-ghost"}
          onClick={() => switchScope("worldcup")}
        >
          Podium nations Mondial
        </button>
      </div>
      {error && <p className="text-sm text-amber-800">{error}</p>}

      {isWorldCup && topThreeWorldCup.length > 0 && (
        <section className="worldcup-podium-stage" aria-label="Podium mondial top 3">
          <div className="worldcup-podium-grid">
            {podiumOrder.map(({ row, rank, heightClass }) => {
              const country = findCountryByCode(row.country_code);
              return (
                <article key={`podium-${row.country_code}-${rank}`} className={`worldcup-podium-column ${heightClass}`}>
                  <div className="worldcup-podium-card">
                    <p className="worldcup-podium-rank">#{rank}</p>
                    <p className="worldcup-podium-country"><CountryFlag country={country} code={row.country_code} size={20} /> {country?.name || row.country_code}</p>
                    <p className="worldcup-podium-score">{row.best_score} pts</p>
                    <p className="worldcup-podium-meta">Niveau {row.level_reached || "-"} • {row.participants || 0} participant(s)</p>
                    <span className={`podium-pack pack-${rank}`}>{WORLD_CUP_PACKS[rank - 1]}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-amber-800/20 text-amber-900">
              <th className="py-2">#</th>
              <th className="py-2">{isWorldCup ? "Pays" : "Joueur"}</th>
              <th className="py-2">{isWorldCup ? "Meilleur score" : "Score"}</th>
              <th className="py-2">Niveau max</th>
              {isWorldCup && <th className="py-2">Participants</th>}
              {isWorldCup && <th className="py-2">Pack podium</th>}
            </tr>
          </thead>
          <tbody>
            {remainingRows.map((row, index) => (
              // En mode World Cup, la table commence apres la scene podium (rang 4).
              // En mode classique, elle demarre a 1 comme avant.
              <tr key={`${row.username || row.country_code || "row"}-${index}`} className="border-b border-amber-900/10">
                <td className="py-2">{isWorldCup ? index + 4 : index + 1}</td>
                <td className="py-2">
                  {isWorldCup
                    ? <><CountryFlag country={findCountryByCode(row.country_code)} code={row.country_code} size={18} /> {findCountryByCode(row.country_code)?.name || row.country_code || "Inconnu"}</>
                    : (row.username || "Anonyme")}
                </td>
                <td className="py-2">{isWorldCup ? row.best_score : row.score}</td>
                <td className="py-2">{row.level_reached || "-"}</td>
                {isWorldCup && <td className="py-2">{row.participants || 0}</td>}
                {isWorldCup && (
                  <td className="py-2">
                    Participation
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isWorldCup && (
        <section className="card space-y-3 border border-amber-800/20 bg-white/70 p-4">
          <h2 className="font-title text-xl text-amber-950">Classement joueurs connectes (mode Mondial)</h2>
          <p className="status-text text-sm">
            Meilleure performance individuelle par joueur connecte, avec son pays de reference.
          </p>

          {worldCupPlayers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-amber-800/20 text-amber-900">
                    <th className="py-2">#</th>
                    <th className="py-2">Joueur</th>
                    <th className="py-2">Pays</th>
                    <th className="py-2">Meilleur score</th>
                    <th className="py-2">Niveau max</th>
                  </tr>
                </thead>
                <tbody>
                  {worldCupPlayers.map((player, index) => {
                    const country = findCountryByCode(player.country_code);
                    return (
                      <tr key={`${player.user_id || player.username}-${index}`} className="border-b border-amber-900/10">
                        <td className="py-2">{index + 1}</td>
                        <td className="py-2">{player.username || "Joueur"}</td>
                        <td className="py-2"><CountryFlag country={country} code={player.country_code} size={18} /> {country?.name || player.country_code || "Inconnu"}</td>
                        <td className="py-2">{player.best_score || 0}</td>
                        <td className="py-2">{player.level_reached || "-"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="status-text text-sm">
              Aucun score connecte disponible pour le moment sur le mode Mondial.
            </p>
          )}
        </section>
      )}
    </section>
  );
}
