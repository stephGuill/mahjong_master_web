/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/components/CountryFlag.jsx
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
import { findCountryByCode } from "../data/worldCupCountries.js";

/**
 * Drapeau pays avec image reelle + fallback emoji.
 * @param {{ code?: string, country?: any, size?: number, className?: string }} props
 * @returns {JSX.Element}
 */
export default function CountryFlag({ code, country = null, size = 20, className = "" }) {
  const resolved = country || findCountryByCode(code || "");
  const label = resolved?.name || String(code || "").toUpperCase() || "Pays";

  if (resolved?.flagUrlPng) {
    return (
      <img
        src={resolved.flagUrlPng}
        srcSet={resolved.flagUrl2x ? `${resolved.flagUrlPng} 1x, ${resolved.flagUrl2x} 2x` : undefined}
        width={size}
        height={Math.round(size * 0.72)}
        loading="lazy"
        decoding="async"
        alt={`Drapeau ${label}`}
        title={label}
        className={`inline-block rounded-sm border border-amber-900/25 object-cover align-middle ${className}`}
        style={{ width: `${size}px`, height: `${Math.round(size * 0.72)}px` }}
      />
    );
  }

  return (
    <span className={className} role="img" aria-label={`Drapeau ${label}`} title={label}>
      {resolved?.flag || "🏳"}
    </span>
  );
}
