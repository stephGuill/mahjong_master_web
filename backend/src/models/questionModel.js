/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/models/questionModel.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Couche SQL des questions de quiz.
import { query } from "../config/db.js";

/**
 * Liste les questions quiz, optionnellement filtrees par niveau.
 * @param {number|undefined} level
 * @returns {Promise<any[]>}
 */
export async function listQuestions(level) {
  // Requete dynamique simple: toutes les questions ou filtre par niveau.
  const params = [];
  let sql = "SELECT * FROM questions";

  if (level) {
    params.push(level);
    sql += " WHERE level = $1";
  }

  sql += " ORDER BY id DESC";
  const result = await query(sql, params);
  return result.rows;
}

/**
 * Cree une question en base.
 * @param {{ level:number, question:string, optionA:string, optionB:string, optionC:string, optionD:string, correctOption:string, explanation?:string }} data
 * @returns {Promise<any>}
 */
export async function createQuestion(data) {
  // Mapping camelCase (API) vers snake_case (schema SQL).
  const sql = `
    INSERT INTO questions (level, question, option_a, option_b, option_c, option_d, correct_option, explanation)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *
  `;
  const values = [
    data.level,
    data.question,
    data.optionA,
    data.optionB,
    data.optionC,
    data.optionD,
    data.correctOption,
    data.explanation || null
  ];
  const result = await query(sql, values);
  return result.rows[0];
}

/**
 * Met a jour une question par identifiant.
 * @param {number} id
 * @param {{ level:number, question:string, optionA:string, optionB:string, optionC:string, optionD:string, correctOption:string, explanation?:string }} data
 * @returns {Promise<any|null>}
 */
export async function updateQuestion(id, data) {
  // Update complet pour garder un contrat API explicite.
  const sql = `
    UPDATE questions
    SET level = $2,
        question = $3,
        option_a = $4,
        option_b = $5,
        option_c = $6,
        option_d = $7,
        correct_option = $8,
        explanation = $9
    WHERE id = $1
    RETURNING *
  `;
  const values = [
    id,
    data.level,
    data.question,
    data.optionA,
    data.optionB,
    data.optionC,
    data.optionD,
    data.correctOption,
    data.explanation || null
  ];
  const result = await query(sql, values);
  return result.rows[0] || null;
}

/**
 * Supprime une question par identifiant.
 * @param {number} id
 * @returns {Promise<any|null>}
 */
export async function deleteQuestion(id) {
  // Retourne l'id supprime pour permettre la gestion 404 cote controleur.
  const result = await query("DELETE FROM questions WHERE id = $1 RETURNING id", [id]);
  return result.rows[0] || null;
}
