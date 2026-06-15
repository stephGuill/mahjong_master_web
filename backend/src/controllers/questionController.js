/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/controllers/questionController.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Controleur CRUD des questions quiz (lecture publique, ecriture admin).
import {
  listQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion
} from "../models/questionModel.js";

function validatePayload(body) {
  // Validation de presence des champs obligatoires attendus par la base.
  const required = [
    "level",
    "question",
    "optionA",
    "optionB",
    "optionC",
    "optionD",
    "correctOption"
  ];

  return required.every((key) => Boolean(body[key]));
}

/**
 * Liste les questions, avec filtre optionnel par niveau.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
export async function getQuestions(req, res, next) {
  try {
    // Permet un filtrage optionnel par niveau de difficulte.
    const level = req.query.level ? Number(req.query.level) : undefined;
    const items = await listQuestions(level);
    res.json(items);
  } catch (error) {
    next(error);
  }
}

/**
 * Cree une question quiz.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<import('express').Response|void>}
 */
export async function postQuestion(req, res, next) {
  try {
    // Creation d'une question complete (enforcee par validatePayload).
    if (!validatePayload(req.body)) {
      return res.status(400).json({ message: "Payload invalide" });
    }

    const created = await createQuestion(req.body);
    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
}

/**
 * Met a jour une question existante.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<import('express').Response|void>}
 */
export async function putQuestion(req, res, next) {
  try {
    // Mise a jour complete d'une question existante.
    if (!validatePayload(req.body)) {
      return res.status(400).json({ message: "Payload invalide" });
    }

    const id = Number(req.params.id);
    const updated = await updateQuestion(id, req.body);

    if (!updated) {
      return res.status(404).json({ message: "Question introuvable" });
    }

    return res.json(updated);
  } catch (error) {
    return next(error);
  }
}

/**
 * Supprime une question par son id.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<import('express').Response|void>}
 */
export async function removeQuestion(req, res, next) {
  try {
    // Suppression definitive d'une question par son identifiant.
    const id = Number(req.params.id);
    const deleted = await deleteQuestion(id);

    if (!deleted) {
      return res.status(404).json({ message: "Question introuvable" });
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}
