/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/pages/HomePage.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Page d'accueil type lobby: navigation, preview gameplay et apercu classement.
// Le but est de donner une lecture rapide des modes de jeu et des raccourcis.
import { Link } from "react-router-dom";
import LogoMark from "../components/LogoMark.jsx";

const ladderRows = [
  { name: "Kai", score: 12480, rank: "S" },
  { name: "Nora", score: 11720, rank: "A" },
  { name: "DevFox", score: 10940, rank: "A" },
  { name: "Mila", score: 9820, rank: "B" }
];

/**
 * Page lobby d'accueil avec apercu gameplay et ladder.
 * @returns {JSX.Element}
 */
export default function HomePage() {
  return (
    <section className="home-shell stack-16">
      <article className="worldcup-home-hero v2-appear">
        <div className="worldcup-home-copy">
          <p className="worldcup-kicker">Evenement live</p>
          <h1 className="font-title text-4xl md:text-6xl" style={{ color: "#ffffff" }}>
            Special Mondial de Foot
          </h1>
          <p className="text-sm md:text-base text-white/90">
            Choisis un pays du Mondial, joue sous ses couleurs, invite des adversaires et vise le podium des nations.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link to="/worldcup" className="btn-gold">Rejoindre l&apos;evenement</Link>
            <Link to="/leaderboard?scope=worldcup" className="btn-ghost border-white/30 bg-white/15 text-white">
              Voir le podium nations
            </Link>
          </div>
        </div>

        <div className="worldcup-home-scoreboard">
          <div className="worldcup-home-scorecard">
            <p className="worldcup-home-label">Mode</p>
            <p className="worldcup-home-value">Mahjong x Coupe du Monde</p>
          </div>
          <div className="worldcup-home-scorecard">
            <p className="worldcup-home-label">Defi</p>
            <p className="worldcup-home-value">Podium special pays</p>
          </div>
          <div className="worldcup-home-scorecard">
            <p className="worldcup-home-label">Récompenses</p>
            <p className="worldcup-home-value">Gros, moyen, petit pack cadeaux</p>
          </div>
        </div>
      </article>

      {/* Bloc hero qui presente l'identite visuelle et le positionnement du jeu. */}
      <article className="card hero-fixed v2-appear stack-16">
        <LogoMark />
        <h1 className="baseline-title font-title text-3xl md:text-5xl" style={{ color: "#0f4d47" }}>
          Mahjong Master Web V2
        </h1>
        <p className="baseline-body status-text text-[15px] md:text-base">
          Interface lobby inspirée du screenshot: panneaux encadres, centre de jeu mis en avant et ladder
          lateral, presque comme un menu principal de jeu mobile.
        </p>
      </article>

      {/* Trois panneaux: menu, core gameplay et ladder. */}
      <div className="lobby-wrap v2-appear">
        <article className="game-frame corner-deco panel-menu">
          <div className="ornament-corners" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <span className="corner-mini tl" aria-hidden="true">✦</span>
          <span className="corner-mini tr" aria-hidden="true">✦</span>
          <span className="corner-mini bl" aria-hidden="true">✦</span>
          <span className="corner-mini br" aria-hidden="true">✦</span>
          <h2 className="frame-title">MENU PRINCIPAL</h2>
          <div className="game-frame-inner frame-stack">
            <div className="flex items-center justify-between">
              <span className="ribbon-badge">Lobby</span>
              <span className="side-coins">8880 pts</span>
            </div>
            <div className="wood-divider" />

            <div className="stack-8">
              <Link to="/play" className="menu-pill">
                Demarrer Partie
              </Link>
              <Link to="/auth" className="menu-pill">
                Compte Joueur
              </Link>
              <Link to="/faq" className="menu-pill">
                Tutoriel & FAQ
              </Link>
              <Link to="/legal" className="menu-pill">
                Regles RGPD
              </Link>
              <Link to="/leaderboard" className="menu-pill">
                Voir Classement
              </Link>
            </div>

            <div className="wood-divider" />

            <div className="widget-card">
              <p className="widget-title">Progression saison</p>
              <div className="mt-2 progress-track">
                <div className="progress-fill" style={{ width: "72%" }} />
              </div>
              <p className="mt-2 text-xs status-text">72% vers ligue Or</p>
            </div>

            <div className="widget-card">
              <p className="widget-title">Quete quotidienne</p>
              <p className="mt-1 text-sm status-text">Gagner 3 quiz sans erreur</p>
            </div>
          </div>
        </article>

        <article className="game-frame corner-deco panel-core">
          <div className="ornament-corners" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <span className="corner-mini tl" aria-hidden="true">✦</span>
          <span className="corner-mini tr" aria-hidden="true">✦</span>
          <span className="corner-mini bl" aria-hidden="true">✦</span>
          <span className="corner-mini br" aria-hidden="true">✦</span>
          <h2 className="frame-title">CORE GAMEPLAY</h2>
          <div className="core-stage">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm uppercase tracking-[0.2em] text-amber-200/85">Niveau 07 • Combo x3</p>
              <span className="ribbon-badge">Timer 02:14</span>
            </div>
            <p className="mt-2 font-title text-2xl md:text-3xl">Associe, Reponds, Progresse</p>
            <p className="mt-2 text-sm text-amber-100/85 md:text-base">
              Associe les paires libres. Les tuiles quiz donnent un joker double paire. Le timer et le score
              montent a chaque niveau valide.
            </p>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <div className="rounded-2xl border border-amber-200/30 bg-black/10 p-2.5">
                <p className="baseline-tight text-xs uppercase tracking-[0.12em] text-amber-100/85">XP Niveau</p>
                <div className="mt-2 progress-track">
                  <div className="progress-fill" style={{ width: "58%" }} />
                </div>
              </div>
              <div className="rounded-2xl border border-amber-200/30 bg-black/10 p-2.5">
                <p className="baseline-tight text-xs uppercase tracking-[0.12em] text-amber-100/85">Joker Charge</p>
                <div className="mt-2 progress-track">
                  <div className="progress-fill" style={{ width: "33%" }} />
                </div>
              </div>
            </div>

            <div className="wood-divider" />

            <div className="core-grid">
              {[
                "JS", "JS", "RE", "RE",
                "DB", "DB", "?", "TS",
                "TS", "API", "API", "?"
              ].map((tile, idx) => (
                <div
                  key={`${tile}-${idx}`}
                  className={`core-tile core-tile-reveal ${tile === "?" ? "core-tile-quiz" : "core-tile-standard"}`}
                  style={{ "--tile-depth": idx % 3, "--tile-index": idx }}
                >
                  {tile}
                </div>
              ))}
            </div>

            <p className="baseline-tight mt-2 text-xs text-amber-100/80">
              Apercu visuel: les tuiles quiz interactives sont disponibles uniquement dans "Jouer Maintenant".
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/play" className="btn-gold">
                Jouer Maintenant
              </Link>
              <Link to="/profile" className="btn-ghost border-amber-200/30 bg-white/20 text-amber-50">
                Voir Mon Profil
              </Link>
            </div>
          </div>
        </article>

        <article className="game-frame corner-deco panel-ladder">
          <div className="ornament-corners" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <span className="corner-mini tl" aria-hidden="true">✦</span>
          <span className="corner-mini tr" aria-hidden="true">✦</span>
          <span className="corner-mini bl" aria-hidden="true">✦</span>
          <span className="corner-mini br" aria-hidden="true">✦</span>
          <h2 className="frame-title">LADDER</h2>
          <div className="game-frame-inner frame-stack">
            <div className="flex items-center justify-between">
              <span className="ribbon-badge">Top Joueurs</span>
              <span className="side-coins">Saison 12</span>
            </div>
            <div className="wood-divider" />

            {ladderRows.map((row, index) => (
              <div key={row.name} className="ladder-row">
                <div>
                  <p className="font-title text-lg text-amber-900">#{index + 1} {row.name}</p>
                  <p className="text-xs text-amber-950/70">Division {row.rank}</p>
                </div>
                <p className="font-semibold text-amber-950">{row.score}</p>
              </div>
            ))}

            <div className="wood-divider" />

            <div className="widget-card">
              <p className="widget-title">Mon rang actuel</p>
              <div className="mt-1 flex items-center justify-between">
                <p className="font-title text-lg text-amber-900">#248</p>
                <span className="side-coins">+12 ce soir</span>
              </div>
              <div className="mt-2 progress-track">
                <div className="progress-fill" style={{ width: "44%" }} />
              </div>
            </div>

            <Link to="/leaderboard" className="btn-primary mt-2 inline-flex w-full justify-center">
              Ouvrir le vrai podium
            </Link>
          </div>
        </article>
      </div>

      {/* Cartes de synthese pour rappeler les deux modes de jeu et le bonus quiz. */}
      <div className="bottom-fixed-grid">
        <div className="card bottom-fixed-card v2-appear">
          <p className="font-title text-xl" style={{ color: "#6f3d22" }}>Mode Invite</p>
          <p className="status-text mt-1 text-sm">Aucun compte requis, score local immediate.</p>
        </div>
        <div className="card bottom-fixed-card v2-appear">
          <p className="font-title text-xl" style={{ color: "#0f4d47" }}>Mode Connecte</p>
          <p className="status-text mt-1 text-sm">Synchronisation vers le classement global.</p>
        </div>
        <div className="card bottom-fixed-card v2-appear">
          <p className="font-title text-xl" style={{ color: "#6f3d22" }}>Quiz Bonus</p>
          <p className="status-text mt-1 text-sm">Reponds juste pour gagner des jokers.</p>
        </div>
      </div>
    </section>
  );
}
