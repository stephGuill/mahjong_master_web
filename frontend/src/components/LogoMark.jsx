/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/components/LogoMark.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Marque visuelle reutilisable sur l'accueil et les sections d'identite.
// Elle sert de repere graphique stable dans les pages de presentation.
/**
 * Signature visuelle compacte du produit.
 * @returns {JSX.Element}
 */
export default function LogoMark() {
  return (
    <div className="inline-flex items-center gap-3 rounded-2xl border border-amber-800/25 bg-white/70 px-4 py-2">
      <div className="grid h-11 w-11 place-items-center rounded-xl border-2 border-emerald-800 bg-amber-100 text-lg font-bold text-emerald-800">
        MJ
      </div>
      <div>
        <p className="font-title text-sm uppercase tracking-wide text-amber-700">Mahjong</p>
        <p className="font-title text-lg leading-tight text-emerald-900">Master Web</p>
      </div>
    </div>
  );
}
