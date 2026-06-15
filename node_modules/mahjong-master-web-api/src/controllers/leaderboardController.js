// Controleur de lecture du classement global.
import { getTopScores, getWorldCupTopScores } from "../models/gameModel.js";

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
    const rows = scope === "worldcup" ? await getWorldCupTopScores(limit) : await getTopScores(limit);
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}
