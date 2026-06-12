// Client HTTP minimal: injecte JWT si present et uniformise la gestion d'erreur API.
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

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const isJson = response.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    // On remonte un message exploitable par les pages (Auth, Leaderboard, etc.).
    throw new Error(data?.message || "Erreur API");
  }

  return data;
}
