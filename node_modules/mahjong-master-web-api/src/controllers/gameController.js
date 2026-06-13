// Controleur de soumission de partie: reception score/niveau/duree depuis le frontend
// et delegation a la couche modele qui gere la transaction BD complete.
import { createGame } from "../models/gameModel.js";
import { updateBestScore } from "../models/userModel.js";

/**
 * Enregistre une partie terminee puis met a jour le meilleur score utilisateur.
 * @param {import('express').Request & { user?: { id?: number } }} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<import('express').Response|void>}
 */
export async function postGame(req, res, next) {
  try {
    // Destructuration avec valeurs par defaut pour supporter joueur invite et connecte.
    const {
      mode = "online",
      levelReached = 1,
      score = 0,
      durationSeconds = 0,
      // rewardInventory: inventaire complet des cadeaux envoye par le frontend
      // apres chaque niveau (joker, shuffle, intuition, undo).
      rewardInventory = {}
    } = req.body;

    // createGame gere la persistance differenciee invite/connecte:
    // - invite: seule la partie est enregistree
    // - connecte: partie + progression + cadeaux en transaction atomique
    const game = await createGame({
      userId: req.user?.id,
      mode,
      levelReached,
      score,
      durationSeconds,
      rewardInventory
    });

    if (req.user?.id) {
      // Mise a jour independante du best_score pour ne pas ralentir la transaction principale.
      // GREATEST en SQL garantit qu'on ne descend jamais sous l'ancien record.
      await updateBestScore(req.user.id, score);
    }

    // 201 Created: la ressource partie est bien creee cote backend.
    return res.status(201).json(game);
  } catch (error) {
    return next(error);
  }
}
