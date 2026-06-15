/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/pages/FaqPage.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// FAQ statique pour expliquer gameplay, compte et securite utilisateur.
const items = [
  {
    q: "Peut-on jouer sans compte ?",
    a: "Oui. Le mode invite fonctionne hors connexion et garde un score local sur l'appareil."
  },
  {
    q: "A quoi servent les tuiles quiz ?",
    a: "Elles declenchent une question dev. Une bonne reponse donne un joker double paire."
  },
  {
    q: "Comment evolue la difficulte ?",
    a: "Chaque niveau ajoute des paires et des questions plus avancees en developpement web."
  },
  {
    q: "Comment proteger mon compte ?",
    a: "Le backend stocke les mots de passe en hash et utilise des JWT pour les sessions."
  }
];

/**
 * Page FAQ statique.
 * @returns {JSX.Element}
 */
export default function FaqPage() {
  return (
    <section className="card space-y-4">
      <h1 className="section-title">FAQ</h1>
      <div className="space-y-3">
        {items.map((item) => (
          <article key={item.q} className="rounded-2xl border border-amber-800/20 bg-white/75 p-3">
            <h2 className="font-semibold text-amber-950">{item.q}</h2>
            <p className="status-text">{item.a}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
