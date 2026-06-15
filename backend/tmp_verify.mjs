/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/tmp_verify.mjs
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
import dotenv from "dotenv";
dotenv.config();
import pkg from "pg";
const { Pool } = pkg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const sql = "UPDATE users SET email_verified_at = NOW() WHERE id = 8 AND email_verified_at IS NULL RETURNING id, username, email, email_verified_at";
const r = await pool.query(sql);
console.log("Lignes modifiees:", r.rowCount);
console.table(r.rows);
await pool.end();
