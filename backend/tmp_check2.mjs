/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/tmp_check2.mjs
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
import dotenv from "dotenv";
dotenv.config();
import pkg from "pg";
const { Pool } = pkg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const r = await pool.query("SELECT id, username, email, email_verified_at FROM users ORDER BY id DESC");
console.table(r.rows.map(x => ({ id: x.id, username: x.username, email: x.email, verified: x.email_verified_at ? x.email_verified_at.toISOString() : "NON" })));
await pool.end();
