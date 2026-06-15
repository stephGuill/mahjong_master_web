/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/controllers/leaderboardController.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Controleur de lecture du classement global.
import { getTopScores, getWorldCupPlayerScores, getWorldCupTopScores } from "../models/gameModel.js";

/**
 * Retourne les meilleurs scores globaux.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<import('express').Response|void>}
 */
export async function getLeaderboard(req, res, next) {
  try {
    // Le client peut surcharger la limite via query string (?limit=...).
    const limit = req.query.limit ? Number(req.query.limit) : 20;
    const scope = String(req.query.scope || "classic").toLowerCase();
    const detail = String(req.query.detail || "countries").toLowerCase();

    let rows;
    if (scope === "worldcup" && detail === "players") {
      rows = await getWorldCupPlayerScores(limit);
    } else if (scope === "worldcup") {
      rows = await getWorldCupTopScores(limit);
    } else {
      rows = await getTopScores(limit);
    }

    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}
