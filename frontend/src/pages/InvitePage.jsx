/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/pages/InvitePage.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Page d'arrivee des invitations: valide le token d'invite et guide le testeur.
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import CountryFlag from "../components/CountryFlag.jsx";
import { apiFetch } from "../services/api.js";
import { findCountryByCode } from "../data/worldCupCountries.js";

/**
 * Validation frontend d'un lien d'invitation ami.
 * @returns {JSX.Element}
 */
export default function InvitePage() {
  const location = useLocation();
  const [status, setStatus] = useState("Verification de l'invitation...");
  const [ok, setOk] = useState(false);
  const [inviteMeta, setInviteMeta] = useState(null);

  const token = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get("token") || "";
  }, [location.search]);

  useEffect(() => {
    let active = true;

    async function validateInvite() {
      // Sans token, on ne peut pas activer le parcours de test.
      if (!token) {
        setStatus("Lien d'invitation incomplet.");
        return;
      }

      try {
        const data = await apiFetch(`/invites/accept?token=${encodeURIComponent(token)}`);
        if (!active) return;
        setOk(true);
        setInviteMeta({
          eventCode: data.eventCode || null,
          eventCountryCode: data.eventCountryCode || null
        });
        setStatus(data.message || "Invitation validee. Tu peux tester le jeu.");
      } catch (error) {
        if (!active) return;
        setStatus(error.message || "Lien d'invitation invalide ou expire.");
      }
    }

    validateInvite();

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <section className="card mx-auto max-w-xl space-y-4">
      <h1 className="section-title">Invitation de test</h1>
      <p className="status-text text-sm">{status}</p>

      {ok && inviteMeta?.eventCode === "worldcup" && (
        <div className="worldcup-registration-status">
          <p className="font-semibold">Invitation evenement detectee</p>
          <p className="text-sm">
            <CountryFlag code={inviteMeta.eventCountryCode} size={18} /> Rejoins le defi nations pour {findCountryByCode(inviteMeta.eventCountryCode)?.name || inviteMeta.eventCountryCode || "ce pays"}.
          </p>
        </div>
      )}

      {ok && (
        <div className="grid gap-2 sm:grid-cols-2">
          <Link to="/auth" className="btn-primary text-center">Creer un compte test</Link>
          <Link to={inviteMeta?.eventCode === "worldcup" ? "/worldcup" : "/play"} className="btn-ghost text-center">
            {inviteMeta?.eventCode === "worldcup" ? "Rejoindre le Special Mondial" : "Tester en mode invite"}
          </Link>
        </div>
      )}
    </section>
  );
}
