/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/scripts/upsertAdmin.mjs
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const ADMIN_EMAIL = "admin@mahjong-master-web.local";
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD_HASH = "$2a$10$9qFVUivCxqvaKMU80qE2ce.CDNzNpPMz8tGMoXq23.xqr1pQ1R0s2";

async function main() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `INSERT INTO roles (code, label)
       VALUES ('admin', 'Administrateur')
       ON CONFLICT (code) DO NOTHING`
    );

    await client.query(
      `INSERT INTO roles (code, label)
       VALUES ('player', 'Joueur')
       ON CONFLICT (code) DO NOTHING`
    );

    const userResult = await client.query(
      `INSERT INTO users (username, email, password_hash, role, best_score, email_verified_at)
       VALUES ($1, $2, $3, 'admin', 0, NOW())
       ON CONFLICT (email)
       DO UPDATE SET
         username = EXCLUDED.username,
         password_hash = EXCLUDED.password_hash,
         role = 'admin',
         email_verified_at = COALESCE(users.email_verified_at, NOW()),
         updated_at = NOW()
       RETURNING id, email, role`,
      [ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_PASSWORD_HASH]
    );

    const user = userResult.rows[0];

    await client.query(
      `INSERT INTO user_roles (user_id, role_id)
       SELECT $1, id FROM roles WHERE code = 'admin'
       ON CONFLICT (user_id, role_id) DO NOTHING`,
      [user.id]
    );

    await client.query("COMMIT");

    console.log(`admin-upsert-ok id=${user.id} email=${user.email} role=${user.role}`);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("admin-upsert-failed", error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
