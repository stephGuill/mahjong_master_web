/**
 * EXPLICATION FICHIER:
 * - Chemin: frontend/src/services/api.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Client HTTP minimal: injecte le JWT si present et uniformise la gestion des erreurs API.
const API_URL = import.meta.env.VITE_API_URL || "/api";

/**
 * Execute un appel HTTP vers l'API backend avec gestion token et erreurs.
 * @param {string} path
 * @param {RequestInit & { headers?: Record<string, string> }} [options={}]
 * @returns {Promise<any>}
 */
export async function apiFetch(path, options = {}) {
  // Lecture du token stocke localement apres authentification.
  const token = localStorage.getItem("mmw_token");
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  // Si un utilisateur est connecte, on transmet son token sur chaque requete.
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Construction de l'URL finale puis lecture de la reponse JSON si disponible.
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const isJson = response.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    // On remonte un message exploitable par les pages (Auth, Leaderboard, etc.).
    throw new Error(data?.message || "Erreur API");
  }

  return data;
}
