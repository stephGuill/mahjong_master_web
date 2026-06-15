/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/pages/LegalPage.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Page legale simplifiee (RGPD): finalite des donnees, droits utilisateur et securite.
/**
 * Page d'information legale et RGPD.
 * @returns {JSX.Element}
 */
export default function LegalPage() {
  return (
    <section className="card space-y-4">
      <h1 className="section-title">RGPD et droits numeriques</h1>
      <article className="space-y-2 status-text">
        <p>
          Donnees collectées: email, pseudo, score. Ces donnees servent uniquement a l'authentification
          et au classement.
        </p>
        <p>
          Base legale: execution du service. Conservation limitee aux besoins fonctionnels du jeu.
        </p>
        <p>
          Droits utilisateur: acces, rectification, suppression du compte et retrait du consentement.
        </p>
        <p>
          Securite: mots de passe hashes, JWT, limitation de requetes et bonnes pratiques OWASP cote API.
        </p>
        <p>
          Contact DPO: dpo@mahjong-master-web.example (a remplacer en production).
        </p>
      </article>
    </section>
  );
}
