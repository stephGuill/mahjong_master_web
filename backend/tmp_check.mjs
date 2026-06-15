/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/tmp_check.mjs
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
import dotenv from "dotenv"; dotenv.config(); import pg from "pg"; const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL }); const r = await pool.query("SELECT id, username, email, email_verified_at FROM users ORDER BY id DESC LIMIT 20"); console.table(r.rows.map(x => ({ id: x.id, username: x.username, email: x.email, verified: x.email_verified_at ? "OUI" : "NON" }))); await pool.end();
