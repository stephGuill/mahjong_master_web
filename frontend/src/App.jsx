// Shell applicatif: header, navigation desktop/mobile et mapping des routes React.
import { useEffect, useState } from "react";
import { NavLink, Route, Routes } from "react-router-dom";
import { useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage.jsx";
import PlayPage from "./pages/PlayPage.jsx";
import LeaderboardPage from "./pages/LeaderboardPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import VerifyEmailPage from "./pages/VerifyEmailPage.jsx";
import InvitePage from "./pages/InvitePage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import FaqPage from "./pages/FaqPage.jsx";
import LegalPage from "./pages/LegalPage.jsx";

// Navigation principale reutilisee par le header desktop et le panneau mobile.
const publicLinks = [
  { to: "/", label: "Accueil" },
  { to: "/play", label: "Jouer" },
  { to: "/leaderboard", label: "Podium" },
  { to: "/faq", label: "FAQ" },
  { to: "/legal", label: "RGPD" }
];

/**
 * Shell principal de l'application (navigation + routes).
 * @returns {JSX.Element}
 */
export default function App() {
  // Etat d'ouverture du menu lateral mobile.
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(localStorage.getItem("mmw_token")));
  const location = useLocation();

  const links = [
    ...publicLinks,
    isAuthenticated
      ? { to: "/profile", label: "Mon Profil" }
      : { to: "/auth", label: "Connexion" }
  ];

  // A chaque navigation, on referme le panneau mobile pour garder l'interface propre.
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function syncAuthFromStorage() {
      setIsAuthenticated(Boolean(localStorage.getItem("mmw_token")));
    }

    window.addEventListener("storage", syncAuthFromStorage);
    window.addEventListener("mmw-auth-changed", syncAuthFromStorage);

    return () => {
      window.removeEventListener("storage", syncAuthFromStorage);
      window.removeEventListener("mmw-auth-changed", syncAuthFromStorage);
    };
  }, []);

  return (
    <div className="min-h-screen bg-scene text-ink">
      {/* Bandeau haut de page: identité + navigation principale. */}
      <header className="wood-strip sticky top-0 z-20 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-8">
          <NavLink to="/" className="flex items-center gap-2 font-title text-xl tracking-wide text-amber-100 baseline-tight">
            <span className="grid h-8 w-8 place-items-center rounded-full border border-amber-200/60 bg-amber-300/20 text-sm">
              MM
            </span>
            Mahjong Master Web
          </NavLink>

          <button
            type="button"
            className="mobile-nav-toggle"
            aria-label="Ouvrir le menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(true)}
          >
            ☰
          </button>

          <nav className="hidden flex-wrap gap-2 text-sm lg:flex">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 transition ${
                    isActive
                      ? "bg-amber-300 text-amber-950"
                      : "border border-amber-200/40 bg-black/15 text-amber-50 hover:bg-black/30"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Volet mobile superpose quand l'utilisateur ouvre le menu. */}
      {isMenuOpen && (
        <div className="mobile-overlay lg:hidden" onClick={() => setIsMenuOpen(false)}>
          <aside className="mobile-sidebar" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between">
              <p className="font-title text-xl text-amber-100 baseline-tight">Navigation</p>
              <button
                type="button"
                className="mobile-nav-toggle"
                aria-label="Fermer le menu"
                onClick={() => setIsMenuOpen(false)}
              >
                ✕
              </button>
            </div>

            <nav className="mobile-sidebar-nav">
              {links.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `mobile-link ${isActive ? "active" : ""}`}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Router principal de l'application cote client. */}
      {/* Zone principale: chaque route charge une page distincte. */}
      <main className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/play" element={<PlayPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/auth/verify-email" element={<VerifyEmailPage />} />
          <Route path="/invite" element={<InvitePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/legal" element={<LegalPage />} />
        </Routes>
      </main>
    </div>
  );
}
