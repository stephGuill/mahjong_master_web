/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/App.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Shell applicatif: header, navigation desktop/mobile et mapping des routes React.
import { useEffect, useState } from "react";
import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { apiFetch } from "./services/api.js";
import HomePage from "./pages/HomePage.jsx";
import PlayPage from "./pages/PlayPage.jsx";
import LeaderboardPage from "./pages/LeaderboardPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import VerifyEmailPage from "./pages/VerifyEmailPage.jsx";
import InvitePage from "./pages/InvitePage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import FaqPage from "./pages/FaqPage.jsx";
import LegalPage from "./pages/LegalPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import WorldCupPage from "./pages/WorldCupPage.jsx";
import GameplaySettingsPage from "./pages/GameplaySettingsPage.jsx";

// Navigation principale reutilisee par le header desktop et le panneau mobile.
const publicLinks = [
  { to: "/", label: "Accueil", icon: "⛩" },
  { to: "/play", label: "Jouer", icon: "🀄" },
  { to: "/tournament", label: "Tournoi", icon: "🏆" },
  { to: "/worldcup", label: "Special Mondial", icon: "⚽", mobileClass: "mobile-link-worldcup" },
  { to: "/leaderboard", label: "Podium", icon: "🏮" },
  { to: "/gameplay-settings", label: "Reglages Jeu", icon: "🎛" },
  { to: "/faq", label: "FAQ", icon: "🍃" },
  { to: "/legal", label: "RGPD", icon: "📜" }
];

function readStoredRole() {
  try {
    const raw = localStorage.getItem("mmw_user");
    if (!raw) {
      return null;
    }
    const user = JSON.parse(raw);
    return user?.role || null;
  } catch {
    return null;
  }
}

/**
 * Garde de route frontend pour reserver l'acces admin aux comptes role=admin.
 * @param {{ children: React.ReactNode }} props
 * @returns {JSX.Element}
 */
function AdminRoute({ children }) {
  const [guard, setGuard] = useState({ loading: true, allowed: false, redirectTo: "/auth" });

  useEffect(() => {
    let isCancelled = false;

    async function checkAccess() {
      const token = localStorage.getItem("mmw_token");
      if (!token) {
        setGuard({ loading: false, allowed: false, redirectTo: "/auth" });
        return;
      }

      const role = readStoredRole();
      if (role === "admin") {
        setGuard({ loading: false, allowed: true, redirectTo: "/admin" });
        return;
      }

      try {
        const data = await apiFetch("/auth/me");
        if (isCancelled) {
          return;
        }

        if (data?.user) {
          localStorage.setItem("mmw_user", JSON.stringify(data.user));
          window.dispatchEvent(new Event("mmw-auth-changed"));

          if (data.user.role === "admin") {
            setGuard({ loading: false, allowed: true, redirectTo: "/admin" });
            return;
          }
        }

        setGuard({ loading: false, allowed: false, redirectTo: "/profile" });
      } catch {
        if (isCancelled) {
          return;
        }
        localStorage.removeItem("mmw_token");
        localStorage.removeItem("mmw_user");
        window.dispatchEvent(new Event("mmw-auth-changed"));
        setGuard({ loading: false, allowed: false, redirectTo: "/auth" });
      }
    }

    checkAccess();

    return () => {
      isCancelled = true;
    };
  }, []);

  if (guard.loading) {
    return (
      <section className="card mx-auto max-w-lg">
        <p className="status-text">Verification des droits admin...</p>
      </section>
    );
  }

  if (!guard.allowed) {
    return <Navigate to={guard.redirectTo} replace />;
  }

  return <>{children}</>;
}

/**
 * Shell principal de l'application (navigation + routes).
 * @returns {JSX.Element}
 */
export default function App() {
  // Etat d'ouverture du menu lateral mobile.
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(localStorage.getItem("mmw_token")));
  const [userRole, setUserRole] = useState(readStoredRole());
  const [isDark, setIsDark] = useState(() => localStorage.getItem("mmw_dark_mode") === "1");
  const location = useLocation();

  useEffect(() => {
    if (isDark) {
      document.body.classList.add("dark");
      localStorage.setItem("mmw_dark_mode", "1");
    } else {
      document.body.classList.remove("dark");
      localStorage.setItem("mmw_dark_mode", "0");
    }
  }, [isDark]);

  const links = [
    ...publicLinks,
    ...(isAuthenticated && userRole === "admin" ? [{ to: "/admin", label: "Admin", icon: "🧭" }] : []),
    isAuthenticated
      ? { to: "/profile", label: "Mon Profil", icon: "🪷" }
      : { to: "/auth", label: "Connexion", icon: "🕊" }
  ];

  // A chaque navigation, on referme le panneau mobile pour garder l'interface propre.
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function syncAuthFromStorage() {
      setIsAuthenticated(Boolean(localStorage.getItem("mmw_token")));
      setUserRole(readStoredRole());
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
      <header className="wood-strip sticky top-0 z-20">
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
            <button
              type="button"
              className="dark-mode-toggle"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? "Passer en mode clair" : "Passer en mode nuit"}
              title={isDark ? "Mode clair" : "Mode nuit"}
            >
              {isDark ? "☀️ Clair" : "🌙 Nuit"}
            </button>
          </nav>
        </div>
      </header>

      {/* Volet mobile superpose quand l'utilisateur ouvre le menu. */}
      {isMenuOpen && (
        <div className="mobile-overlay lg:hidden" onClick={() => setIsMenuOpen(false)}>
          <aside className="mobile-sidebar" onClick={(event) => event.stopPropagation()}>
            <div className="mobile-sidebar-head">
              <p className="mobile-sidebar-title">Menu</p>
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
                  className={({ isActive }) => `mobile-link ${item.mobileClass || ""} ${isActive ? "active" : ""}`}
                  aria-label={item.label}
                  title={item.label}
                >
                  <span className="mobile-link-icon" aria-hidden="true">{item.icon}</span>
                  <span className="mobile-link-label">{item.label}</span>
                </NavLink>
              ))}
              <button
                type="button"
                className="mobile-link"
                aria-label={isDark ? "Mode clair" : "Mode nuit"}
                title={isDark ? "Mode clair" : "Mode nuit"}
                onClick={() => setIsDark((prev) => !prev)}
              >
                <span className="mobile-link-icon" aria-hidden="true">{isDark ? "☀️" : "🌙"}</span>
                <span className="mobile-link-label">{isDark ? "Clair" : "Nuit"}</span>
              </button>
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
          <Route path="/tournament" element={<PlayPage />} />
          <Route path="/worldcup" element={<WorldCupPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/gameplay-settings" element={<GameplaySettingsPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/auth/verify-email" element={<VerifyEmailPage />} />
          <Route path="/invite" element={<InvitePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route
            path="/admin"
            element={(
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            )}
          />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/legal" element={<LegalPage />} />
        </Routes>
      </main>
    </div>
  );
}
