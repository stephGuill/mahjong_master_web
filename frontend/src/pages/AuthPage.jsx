/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/pages/AuthPage.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Page d'authentification unifiee: connexion + inscription.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../services/api.js";

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }

  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

/**
 * Portail d'authentification (connexion + inscription).
 * @returns {JSX.Element}
 */
export default function AuthPage() {
  // mode = login ou register, form = champs partageables entre les deux formulaires.
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState("");
  const [verificationUrlFallback, setVerificationUrlFallback] = useState("");
  const [isResendingVerification, setIsResendingVerification] = useState(false);
  const [connectedUser, setConnectedUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mmw_user") || "null");
    } catch {
      return null;
    }
  });
  const navigate = useNavigate();

  useEffect(() => {
    async function restoreSession() {
      const token = localStorage.getItem("mmw_token");
      if (!token) {
        return;
      }

      if (connectedUser?.username) {
        setStatus(`Session active: ${connectedUser.username}. Redirection vers ton profil...`);
        navigate("/profile", { replace: true });
        return;
      }

      try {
        const data = await apiFetch("/auth/me");
        if (data?.user) {
          localStorage.setItem("mmw_user", JSON.stringify(data.user));
          window.dispatchEvent(new Event("mmw-auth-changed"));
          setConnectedUser(data.user);
          setStatus(`Session active: ${data.user.username}. Redirection vers ton profil...`);
          navigate("/profile", { replace: true });
        }
      } catch {
        localStorage.removeItem("mmw_token");
        localStorage.removeItem("mmw_user");
      }
    }

    restoreSession();
  }, [connectedUser, navigate]);

  /** @param {React.ChangeEvent<HTMLInputElement>} event */
  function onChange(event) {
    // Mise a jour du champ cible via son attribut name.
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  }

  /** @param {React.FormEvent<HTMLFormElement>} event */
  async function onSubmit(event) {
    event.preventDefault();
    setStatus("Chargement...");
    setVerificationUrlFallback("");

    try {
      // Selection endpoint/payload selon le mode courant (login ou register).
      const path = mode === "login" ? "/auth/login" : "/auth/register";
      const payload = mode === "login"
        ? { email: form.email, password: form.password }
        : form;

      // La meme page pilote deux flux: connexion ou creation de compte.
      const data = await apiFetch(path, {
        method: "POST",
        body: JSON.stringify(payload)
      });

      if (data.token && data.user) {
        // Persistance session cote navigateur pour les appels API suivants.
        localStorage.setItem("mmw_token", data.token);
        localStorage.setItem("mmw_user", JSON.stringify(data.user));
        window.dispatchEvent(new Event("mmw-auth-changed"));
        setConnectedUser(data.user);
        setStatus("Connecte avec succes.");
        navigate("/profile");
      } else {
        setStatus(data.message || "Compte cree. Confirme ton email puis connecte-toi.");
        if (data?.verificationUrl) {
          setVerificationUrlFallback(String(data.verificationUrl));
        }
        setMode("login");
      }
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function onResendVerification() {
    const email = String(form.email || "").trim();
    if (!email) {
      setStatus("Saisis ton email puis clique sur 'Renvoyer l'email de verification'.");
      return;
    }

    setIsResendingVerification(true);
    setStatus("Envoi du nouvel email de verification...");
    setVerificationUrlFallback("");

    try {
      const data = await apiFetch("/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email })
      });
      setStatus(data?.message || "Email de verification renvoye.");
      if (data?.verificationUrl) {
        setVerificationUrlFallback(String(data.verificationUrl));
      }
    } catch (error) {
      setStatus(error.message);
    } finally {
      setIsResendingVerification(false);
    }
  }

  return (
    <section className="card mx-auto max-w-lg space-y-4">
      <h1 className="section-title">Portail joueur</h1>

      <div className="rounded-full border border-amber-800/20 bg-white/70 p-1">
        <div className="grid grid-cols-2 gap-1">
          <button
            className={`rounded-full px-3 py-1.5 font-semibold transition ${
              mode === "login" ? "bg-emerald-700 text-white" : "bg-transparent text-amber-950"
            }`}
            onClick={() => setMode("login")}
          >
            Connexion
          </button>
          <button
            className={`rounded-full px-3 py-1.5 font-semibold transition ${
              mode === "register" ? "bg-emerald-700 text-white" : "bg-transparent text-amber-950"
            }`}
            onClick={() => setMode("register")}
          >
            Inscription
          </button>
        </div>
      </div>

      <form className="grid gap-3" onSubmit={onSubmit}>
        {mode === "register" && (
          <input
            className="input-field"
            name="username"
            placeholder="Pseudo"
            value={form.username}
            onChange={onChange}
            required
          />
        )}
        <input
          className="input-field"
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={onChange}
          required
        />
        <div className="relative">
          <input
            className="input-field"
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Mot de passe"
            value={form.password}
            onChange={onChange}
            required
            minLength={6}
          />
          <button
            type="button"
            className="absolute inset-y-0 right-3 flex items-center text-amber-700 hover:text-amber-900 transition"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          >
            <EyeIcon open={showPassword} />
          </button>
        </div>
        <button className="btn-primary" type="submit">
          {mode === "login" ? "Se connecter" : "Creer un compte"}
        </button>
        {mode === "login" && (
          <button
            className="btn-ghost"
            type="button"
            onClick={onResendVerification}
            disabled={isResendingVerification}
          >
            {isResendingVerification
              ? "Envoi en cours..."
              : "Renvoyer l'email de verification"}
          </button>
        )}
      </form>

      <div className="space-y-3">
        <p className="status-text text-center text-sm">
          Acces rapide
        </p>
        {connectedUser?.username && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              className="btn-primary"
              type="button"
              onClick={() => navigate("/profile")}
            >
              Profil de {connectedUser.username}
            </button>
            <button
              className="btn-ghost"
              type="button"
              onClick={() => navigate("/play")}
            >
              Entrer dans le jeu
            </button>
          </div>
        )}
        {!connectedUser?.username && (
          <p className="status-text text-center text-xs">
            Connecte-toi avec ton compte Mahjong pour acceder au profil et au jeu.
          </p>
        )}
      </div>

      {status && <p className="status-text text-sm">{status}</p>}

      {verificationUrlFallback && (
        <div className="rounded-2xl border border-amber-800/25 bg-white/70 p-3 text-sm">
          <p className="status-text mb-2 text-xs">
            Lien de verification alternatif (mode secours):
          </p>
          <a
            className="btn-primary inline-block text-center"
            href={verificationUrlFallback}
          >
            Verifier mon email maintenant
          </a>
        </div>
      )}
    </section>
  );
}
