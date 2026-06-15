/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/pages/VerifyEmailPage.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Page de verification email: lit le token URL, confirme le compte via API,
// puis ouvre automatiquement la session JWT et redirige vers le profil.
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiFetch } from "../services/api.js";

/**
 * Verifie le token d'inscription et connecte l'utilisateur.
 * @returns {JSX.Element}
 */
export default function VerifyEmailPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState("Verification en cours...");
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);

  // Extraction du token depuis /auth/verify-email?token=...
  const token = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get("token") || "";
  }, [location.search]);

  useEffect(() => {
    let active = true;

    async function verify() {
      if (!token) {
        setStatus("Token manquant. Ouvre le lien recu par email.");
        setFailed(true);
        return;
      }

      try {
        // On utilise POST pour eviter de propager le token dans les logs HTTP de proxy.
        const data = await apiFetch("/auth/verify-email", {
          method: "POST",
          body: JSON.stringify({ token })
        });

        if (!active) return;

        localStorage.setItem("mmw_token", data.token);
        localStorage.setItem("mmw_user", JSON.stringify(data.user));
        setDone(true);
        setStatus("Email confirme. Connexion activee, redirection...");

        setTimeout(() => {
          navigate("/profile");
        }, 1200);
      } catch (error) {
        if (!active) return;
        setFailed(true);
        setStatus(error.message || "Echec de verification email.");
      }
    }

    verify();

    return () => {
      active = false;
    };
  }, [navigate, token]);

  return (
    <section className="card mx-auto max-w-lg space-y-4">
      <h1 className="section-title">Verification du compte</h1>
      <p className="status-text text-sm">{status}</p>

      {done && (
        <p className="text-sm font-semibold" style={{ color: "#0f4d47" }}>
          Compte active. Tu peux maintenant synchroniser ta progression et tes cadeaux.
        </p>
      )}

      {failed && (
        <div className="grid gap-2">
          <Link className="btn-primary text-center" to="/auth">
            Retourner a la connexion
          </Link>
          <p className="status-text text-xs">
            Si le lien est expire, reconnecte-toi puis demande un nouveau lien de confirmation.
          </p>
        </div>
      )}
    </section>
  );
}
