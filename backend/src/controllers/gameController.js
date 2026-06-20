/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/controllers/gameController.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Controleur de soumission de partie: reception score/niveau/duree depuis le frontend
// et delegation a la couche modele qui gere la transaction BD complete.
import { createGame, getWorldCupRegistrations, upsertWorldCupRegistration } from "../models/gameModel.js";
import { updateBestScore } from "../models/userModel.js";

const WORLD_CUP_CODE_ALIASES = {
  AFG: "AF",
  ARG: "AR",
  BRA: "BR",
  DEU: "DE",
  ENG: "GB",
  ESP: "ES",
  FRA: "FR",
  JPN: "JP",
  MAR: "MA",
  PRT: "PT",
  USA: "US"
};

function normalizeWorldCupCountryCode(raw) {
  const candidate = String(raw || "").trim().toUpperCase();
  if (!candidate) {
    return "";
  }

  if (/^[A-Z]{2}$/.test(candidate)) {
    return candidate;
  }

  if (/^[A-Z]{3}$/.test(candidate) && WORLD_CUP_CODE_ALIASES[candidate]) {
    return WORLD_CUP_CODE_ALIASES[candidate];
  }

  return "";
}

function isRecoverableWorldCupReadError(error) {
  const code = String(error?.code || "").toUpperCase();
  const message = String(error?.message || "");

  // Local/dev fallback: DB offline or table not yet migrated should not break
  // the public registrations feed in frontend.
  if (code === "ECONNREFUSED" || code === "42P01") {
    return true;
  }

  return message.includes("ECONNREFUSED") || message.includes("relation \"worldcup_registrations\" does not exist");
}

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

/**
 * Enregistre l'inscription d'un joueur connecte a l'evenement World Cup.
 * @param {import('express').Request & { user?: { id?: number } }} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<import('express').Response|void>}
 */
export async function postWorldCupRegistration(req, res, next) {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: "Authentification requise" });
    }

    const countryCode = normalizeWorldCupCountryCode(req.body?.countryCode);
    const countryName = String(req.body?.countryName || "").trim() || null;

    if (!countryCode) {
      return res.status(400).json({ message: "Code pays World Cup invalide" });
    }

    const registration = await upsertWorldCupRegistration({
      userId: req.user.id,
      countryCode,
      countryName
    });

    return res.status(201).json({
      message: "Inscription World Cup enregistree.",
      registration
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * Retourne la liste publique des inscrits World Cup en base.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<import('express').Response|void>}
 */
export async function getWorldCupRegistrationList(req, res, next) {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 100;
    const rows = await getWorldCupRegistrations(limit);
    return res.json(rows);
  } catch (error) {
    if (isRecoverableWorldCupReadError(error)) {
      return res.json([]);
    }
    return next(error);
  }
}
