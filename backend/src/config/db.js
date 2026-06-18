/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/config/db.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Configuration de la connexion PostgreSQL partagee par tous les modeles.
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const fallbackDatabaseUrl =
  "postgresql://mahjong_web_db_user:RqdwCifj1mPY0qryLKnjQaxrQ9uumDl9@dpg-d8pmelkvikkc739pfkug-a.oregon-postgres.render.com:5432/mahjong_web_db?sslmode=require";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || fallbackDatabaseUrl
});

/**
 * Execute une requete SQL parametree via le pool PostgreSQL.
 * @param {string} text - Requete SQL.
 * @param {Array<any>} [params=[]] - Parametres de substitution.
 * @returns {Promise<import('pg').QueryResult<any>>}
 */
export async function query(text, params = []) {
  return pool.query(text, params);
}

export default pool;
