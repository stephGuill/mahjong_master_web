// Profil local de session: infos user stockees en localStorage + partage ami par email.
import { useState } from "react";
import { apiFetch } from "../services/api.js";

/**
 * Page profil utilisateur local (session navigateur).
 * @returns {JSX.Element}
 */
export default function ProfilePage() {
  // Les donnees utilisateur viennent de la session navigateur, pas d'un store global.
  const user = JSON.parse(localStorage.getItem("mmw_user") || "null");
  const token = localStorage.getItem("mmw_token");
  const [emails, setEmails] = useState("");
  const [inviteMessage, setInviteMessage] = useState("Viens tester mon jeu Mahjong Master Web.");
  const [inviteStatus, setInviteStatus] = useState("");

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

  async function sendInvites(event) {
    event.preventDefault();
    setInviteStatus("Envoi des invitations...");

    try {
      // L'utilisateur peut coller plusieurs adresses separees par virgule, point-virgule ou retour ligne.
      const recipients = emails
        .split(/[\n,;]+/)
        .map((value) => value.trim())
        .filter(Boolean);

      const data = await apiFetch("/invites/send", {
        method: "POST",
        body: JSON.stringify({ recipients, inviteMessage })
      });

      setInviteStatus(data.message || "Invitations envoyees.");
      setEmails("");
    } catch (error) {
      setInviteStatus(error.message || "Impossible d'envoyer les invitations.");
    }
  }

  return (
    <section className="card space-y-3">
      <h1 className="section-title">Profil joueur</h1>
      {!token && <p className="status-text">Mode invite actif. Connecte-toi pour synchroniser tes scores.</p>}
      {token && user && (
        <>
          <p>Pseudo: <strong>{user.username}</strong></p>
          <p>Email: <strong>{user.email}</strong></p>
          <p>Meilleur score: <strong>{user.best_score ?? 0}</strong></p>

          <form className="mt-3 grid gap-2" onSubmit={sendInvites}>
            <p className="font-semibold">Inviter des amis a tester</p>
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
          </form>

          <button onClick={logout} className="btn-ghost w-fit">
            Se deconnecter
          </button>
        </>
      )}
    </section>
  );
}
