/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/pages/PlayPage.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Ecran de jeu: encapsule le moteur Mahjong principal.
import MahjongBoard from "../components/MahjongBoard.jsx";

/**
 * Page de jeu principal.
 * @returns {JSX.Element}
 */
export default function PlayPage() {
  return (
    <section className="space-y-4">
      {/* Encadré d'introduction avant le plateau interactif. */}
      <article className="card">
        <h1 className="section-title">Salon de jeu classique</h1>
        <p className="status-text">
          Regles du Mahjong revisite: associe les paires libres, declenche les quiz et depense tes jokers
          pour accelerer ton avance. Le mode Special Mondial est disponible via l&apos;onglet dedie.
        </p>
      </article>
      <MahjongBoard />
    </section>
  );
}
