// Page d'authentification unifiee: connexion + inscription.
import { useState } from "react";
import { apiFetch } from "../services/api.js";

/**
 * Portail d'authentification (connexion + inscription).
 * @returns {JSX.Element}
 */
export default function AuthPage() {
  // mode = login ou register, form = champs partageables entre les deux formulaires.
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [status, setStatus] = useState("");

  /** @param {React.ChangeEvent<HTMLInputElement>} event */
  function onChange(event) {
    // Mise a jour du champ cible via son attribut name.
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  }

  /** @param {React.FormEvent<HTMLFormElement>} event */
  async function onSubmit(event) {
    event.preventDefault();
    setStatus("Chargement...");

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
        setStatus("Connecte avec succes.");
      } else {
        setStatus(data.message || "Compte cree. Confirme ton email puis connecte-toi.");
        setMode("login");
      }
    } catch (error) {
      setStatus(error.message);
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
        <input
          className="input-field"
          type="password"
          name="password"
          placeholder="Mot de passe"
          value={form.password}
          onChange={onChange}
          required
          minLength={6}
        />
        <button className="btn-primary" type="submit">
          {mode === "login" ? "Se connecter" : "Creer un compte"}
        </button>
      </form>

      {status && <p className="status-text text-sm">{status}</p>}
    </section>
  );
}
