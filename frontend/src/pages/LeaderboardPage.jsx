// Affiche le podium distant; fallback local si l'API est indisponible.
import { useEffect, useState } from "react";
import { apiFetch } from "../services/api.js";

/**
 * Page podium (classement global API + fallback local).
 * @returns {JSX.Element}
 */
export default function LeaderboardPage() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLeaderboard() {
      try {
        // Chargement initial du classement depuis l'API backend.
        const data = await apiFetch("/leaderboard");
        setRows(data);
        setError("");
      } catch {
        // Degradation gracieuse: afficher au moins le meilleur score local invite.
        const localScore = Number(localStorage.getItem("mmw_best_local") || 0);
        setRows([{ username: "Invite", score: localScore, level_reached: 1 }]);
        setError("API indisponible: affichage du score local uniquement.");
      }
    }

    loadLeaderboard();

    // Rafraichissement reactif quand une sauvegarde de score est emise.
    window.addEventListener("mmw-leaderboard-updated", loadLeaderboard);

    return () => {
      window.removeEventListener("mmw-leaderboard-updated", loadLeaderboard);
    };
  }, []);

  return (
    <section className="card space-y-4">
      <h1 className="section-title">Classement des champions</h1>
      {error && <p className="text-sm text-amber-800">{error}</p>}
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-amber-800/20 text-amber-900">
              <th className="py-2">#</th>
              <th className="py-2">Joueur</th>
              <th className="py-2">Score</th>
              <th className="py-2">Niveau</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${row.username}-${index}`} className="border-b border-amber-900/10">
                <td className="py-2">{index + 1}</td>
                <td className="py-2">{row.username || "Anonyme"}</td>
                <td className="py-2">{row.score}</td>
                <td className="py-2">{row.level_reached || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
