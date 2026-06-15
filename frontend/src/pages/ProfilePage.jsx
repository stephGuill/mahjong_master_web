/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/pages/ProfilePage.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Profil local de session: infos user stockees en localStorage + partage ami par email.
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { apiFetch } from "../services/api.js";
import CountryFlag from "../components/CountryFlag.jsx";
import { findCountryByCode, normalizeCountryCode } from "../data/worldCupCountries.js";

/**
 * Page profil utilisateur local (session navigateur).
 * @returns {JSX.Element}
 */
export default function ProfilePage() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const isWorldCupEventInvite = searchParams.get("event") === "worldcup";
  const worldCupCountryCode = String(localStorage.getItem("mmw_worldcup_country") || "").toUpperCase();
  // Les donnees utilisateur viennent de la session navigateur, pas d'un store global.
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("mmw_user") || "null"));
  const token = localStorage.getItem("mmw_token");
  const [emails, setEmails] = useState("");
  const [inviteMessage, setInviteMessage] = useState("Viens tester mon jeu Mahjong Master Web.");
  const [inviteStatus, setInviteStatus] = useState("");
  const [invitePreviewLinks, setInvitePreviewLinks] = useState([]);
  const [profileStatus, setProfileStatus] = useState("");
  const [sessionChecked, setSessionChecked] = useState(false);
  const [avatarDataUrl, setAvatarDataUrl] = useState(() => localStorage.getItem("mmw_profile_avatar_data_url") || "");
  const [profileWorldCupCountryCode, setProfileWorldCupCountryCode] = useState("");
  const selectedCountry = findCountryByCode(profileWorldCupCountryCode);
  const hasWorldCupRegistration = Boolean(profileWorldCupCountryCode && selectedCountry);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("event") !== "worldcup") {
      return;
    }

    const countryCode = String(localStorage.getItem("mmw_worldcup_country") || "").toUpperCase();
    const countryFragment = countryCode ? ` pour ${countryCode}` : "";
    setInviteMessage(
      `Invitation Special Mondial: venez jouer aux couleurs de votre pays${countryFragment} sur Mahjong Master Web !`
    );
  }, [location.search]);

  useEffect(() => {
    async function hydrateProfile() {
      if (!token) {
        setSessionChecked(true);
        return;
      }

      setProfileStatus("Chargement du profil...");

      try {
        const data = await apiFetch("/auth/me");
        if (data?.user) {
          setUser(data.user);
          localStorage.setItem("mmw_user", JSON.stringify(data.user));
          setProfileStatus("");
          setSessionChecked(true);
          return;
        }
        setProfileStatus("Profil introuvable.");
        setSessionChecked(true);
      } catch (error) {
        localStorage.removeItem("mmw_token");
        localStorage.removeItem("mmw_user");
        window.dispatchEvent(new Event("mmw-auth-changed"));
        setUser(null);
        setProfileStatus(error.message || "Session invalide. Reconnecte-toi.");
        setSessionChecked(true);
      }
    }

    hydrateProfile();
  }, [token]);

  useEffect(() => {
    async function hydrateWorldCupCountry() {
      if (!token || !user?.id) {
        setProfileWorldCupCountryCode("");
        return;
      }

      try {
        const rows = await apiFetch("/games/worldcup/registrations");
        const registration = Array.isArray(rows)
          ? rows.find((row) => String(row.user_id || "") === String(user.id))
          : null;

        setProfileWorldCupCountryCode(normalizeCountryCode(registration?.country_code));
      } catch {
        setProfileWorldCupCountryCode("");
      }
    }

    hydrateWorldCupCountry();
  }, [token, user?.id]);

  /**
   * Supprime la session locale puis recharge l'UI.
   * @returns {void}
   */
  function logout() {
    // Deconnexion purement front: suppression token + refresh UI.
    localStorage.removeItem("mmw_token");
    localStorage.removeItem("mmw_user");
    window.location.reload();
  }

  function updateStoredUserAvatar(nextAvatar) {
    try {
      const raw = localStorage.getItem("mmw_user");
      if (!raw) {
        return;
      }

      const parsed = JSON.parse(raw);
      const nextUser = { ...parsed, avatarDataUrl: nextAvatar || null };
      localStorage.setItem("mmw_user", JSON.stringify(nextUser));
      setUser(nextUser);
    } catch {
      // Ignore corruption silently, avatar remains local-only.
    }
  }

  function removeAvatar() {
    localStorage.removeItem("mmw_profile_avatar_data_url");
    setAvatarDataUrl("");
    updateStoredUserAvatar(null);
  }

  function handleAvatarUpload(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setProfileStatus("Selectionne une image valide (jpg, png, webp...).");
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setProfileStatus("Image trop lourde (max 3 Mo). Choisis un fichier plus leger.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      if (!result) {
        setProfileStatus("Impossible de charger l'image selectionnee.");
        return;
      }

      localStorage.setItem("mmw_profile_avatar_data_url", result);
      setAvatarDataUrl(result);
      updateStoredUserAvatar(result);
      setProfileStatus("Avatar mis a jour.");
    };
    reader.onerror = () => {
      setProfileStatus("Lecture de l'image impossible.");
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  async function sendInvites(event) {
    event.preventDefault();
    setInviteStatus("Envoi des invitations...");
    setInvitePreviewLinks([]);

    try {
      // L'utilisateur peut coller plusieurs adresses separees par virgule, point-virgule ou retour ligne.
      const recipients = emails
        .split(/[\n,;]+/)
        .map((value) => value.trim())
        .filter(Boolean);

      const data = await apiFetch("/invites/send", {
        method: "POST",
        body: JSON.stringify({
          recipients,
          inviteMessage,
          eventCode: isWorldCupEventInvite ? "worldcup" : null,
          eventCountryCode: isWorldCupEventInvite ? worldCupCountryCode || null : null
        })
      });

      setInviteStatus(data.message || "Invitations envoyees.");
      setInvitePreviewLinks(Array.isArray(data.invitePreviewLinks) ? data.invitePreviewLinks : []);
      setEmails("");
    } catch (error) {
      const message = error.message || "Impossible d'envoyer les invitations.";

      if (message.toLowerCase().includes("token")) {
        localStorage.removeItem("mmw_token");
        localStorage.removeItem("mmw_user");
        window.dispatchEvent(new Event("mmw-auth-changed"));
        setUser(null);
        setInviteStatus("Session expiree ou invalide. Reconnecte-toi puis reessaie.");
        return;
      }

      setInviteStatus(error.message || "Impossible d'envoyer les invitations.");
    }
  }

  return (
    <section className="card space-y-3">
      <h1 className="section-title">Profil joueur</h1>
      {!token && <p className="status-text">Mode invite actif. Connecte-toi pour synchroniser tes scores.</p>}
      {profileStatus && <p className="status-text text-sm">{profileStatus}</p>}
      {token && !sessionChecked && <p className="status-text text-sm">Verification de la session...</p>}
      {token && sessionChecked && user && (
        <>
          <div className="rounded-2xl border border-amber-800/20 bg-white/70 p-3">
            <p className="font-semibold text-amber-950">Identite joueur</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <div className="h-20 w-20 overflow-hidden rounded-full border-2 border-amber-700/30 bg-amber-100/60">
                {avatarDataUrl ? (
                  <img src={avatarDataUrl} alt="Avatar joueur" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-amber-900">
                    {String(user.username || "?").charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="grid gap-2">
                <label className="btn-ghost w-fit cursor-pointer">
                  Choisir un avatar
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                </label>
                <button type="button" className="btn-ghost w-fit" onClick={removeAvatar} disabled={!avatarDataUrl}>
                  Retirer l'avatar
                </button>
              </div>
              {hasWorldCupRegistration && selectedCountry && (
                <div className="ml-auto rounded-2xl border border-amber-800/20 bg-amber-50/80 px-3 py-2 text-sm text-amber-950">
                  <p className="font-semibold">Pays World Cup enregistre</p>
                  <p className="mt-1 inline-flex items-center gap-2">
                    <CountryFlag country={selectedCountry} size={20} />
                    {selectedCountry.name} ({selectedCountry.code})
                  </p>
                </div>
              )}
            </div>
          </div>

          <p>Pseudo: <strong>{user.username}</strong></p>
          <p>Email: <strong>{user.email}</strong></p>
          <p>Meilleur score: <strong>{user.best_score ?? 0}</strong></p>
          {user.progress && (
            <div className="rounded-2xl border border-amber-800/20 bg-white/70 p-3">
              <p className="font-semibold text-amber-950">Progression sauvegardee</p>
              <p className="status-text text-sm">Niveau actuel: <strong>{user.progress.current_level}</strong></p>
              <p className="status-text text-sm">Niveau max: <strong>{user.progress.max_level}</strong></p>
              <p className="status-text text-sm">Score cumule: <strong>{user.progress.total_score}</strong></p>
              <p className="status-text text-sm">Parties jouees: <strong>{user.progress.total_games}</strong></p>
              <p className="status-text text-sm">Duree totale: <strong>{user.progress.total_duration_seconds}s</strong></p>
            </div>
          )}

          {Array.isArray(user.rewards) && user.rewards.length > 0 && (
            <div className="rounded-2xl border border-amber-800/20 bg-white/70 p-3">
              <p className="font-semibold text-amber-950">Inventaire recompenses</p>
              <ul className="mt-2 grid gap-1 text-sm">
                {user.rewards.map((reward) => (
                  <li key={reward.code}>
                    <span className="status-text">{reward.label} ({reward.code}): </span>
                    <strong>{reward.quantity}</strong>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <form className="mt-3 grid gap-2" onSubmit={sendInvites}>
            <p className="font-semibold">Inviter des amis a tester</p>
            {isWorldCupEventInvite && (
              <p className="rounded-2xl border border-amber-800/20 bg-white/70 p-3 text-sm text-amber-950">
                Invitation taguee World Cup active{worldCupCountryCode ? ` pour ${worldCupCountryCode}` : ""}.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  const countryCode = String(localStorage.getItem("mmw_worldcup_country") || "").toUpperCase();
                  const countryFragment = countryCode ? ` pour ${countryCode}` : "";
                  setInviteMessage(
                    `Invitation Special Mondial: venez jouer aux couleurs de votre pays${countryFragment} sur Mahjong Master Web !`
                  );
                }}
              >
                Utiliser le message Special Mondial
              </button>
            </div>
            <textarea
              className="input-field min-h-24"
              placeholder="Emails separes par virgule ou retour ligne"
              value={emails}
              onChange={(event) => setEmails(event.target.value)}
              required
            />
            <input
              className="input-field"
              placeholder="Petit message optionnel"
              value={inviteMessage}
              onChange={(event) => setInviteMessage(event.target.value)}
              maxLength={240}
            />
            <button className="btn-primary w-fit" type="submit">
              Envoyer les invitations
            </button>
            {inviteStatus && <p className="status-text text-sm">{inviteStatus}</p>}
            {invitePreviewLinks.length > 0 && (
              <div className="rounded-2xl border border-amber-800/20 bg-white/70 p-3">
                <p className="font-semibold text-amber-950">Liens de test (fallback dev)</p>
                <ul className="mt-2 grid gap-1 text-sm">
                  {invitePreviewLinks.map((item) => (
                    <li key={item.inviteUrl}>
                      <a
                        className="text-emerald-800 underline"
                        href={item.inviteUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        {item.recipientEmail}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </form>

          <button onClick={logout} className="btn-ghost w-fit">
            Se deconnecter
          </button>
        </>
      )}
    </section>
  );
}
