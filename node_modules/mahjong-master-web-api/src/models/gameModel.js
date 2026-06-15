import pool, { query } from "../config/db.js";

/**
 * Cree un enregistrement de partie.
 * @param {{ userId?:number|null, mode:string, levelReached:number, score:number, durationSeconds:number, rewardInventory?:Record<string, number> }} params
 * @returns {Promise<any>}
 */
export async function createGame({ userId, mode, levelReached, score, durationSeconds, rewardInventory = {} }) {
  // Cas invite: seule la partie est tracee, sans progression ni inventaire persistant.
  if (!userId) {
    const result = await query(
      `
      INSERT INTO games (user_id, mode, level_reached, score, duration_seconds)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
      `,
      [null, mode || "online", levelReached, score, durationSeconds]
    );
    return result.rows[0];
  }

  // Cas connecte: transaction globale pour garder score/progression/cadeaux coherents.
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1) Historique brut de partie.
    const gameResult = await client.query(
      `
      INSERT INTO games (user_id, mode, level_reached, score, duration_seconds)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
      `,
      [userId, mode || "online", levelReached, score, durationSeconds]
    );

    // 2) Consolidation progression (upsert idempotent par user_id).
    await client.query(
      `
      INSERT INTO user_progress (user_id, current_level, max_level, total_score, total_games, total_duration_seconds, updated_at)
      VALUES ($1, $2, $2, $3, 1, $4, NOW())
      ON CONFLICT (user_id)
      DO UPDATE SET
        current_level = EXCLUDED.current_level,
        max_level = GREATEST(user_progress.max_level, EXCLUDED.current_level),
        total_score = user_progress.total_score + EXCLUDED.total_score,
        total_games = user_progress.total_games + 1,
        total_duration_seconds = user_progress.total_duration_seconds + EXCLUDED.total_duration_seconds,
        updated_at = NOW()
      `,
      [userId, levelReached, score, durationSeconds]
    );

    // 3) Synchronisation inventaire cadeaux transmis par le client.
    for (const [rewardCode, quantityRaw] of Object.entries(rewardInventory || {})) {
      const quantity = Number(quantityRaw);
      if (!Number.isFinite(quantity) || quantity < 0) {
        // Ignore les donnees invalides sans casser l'enregistrement de la partie.
        continue;
      }

      // On lit l'ancien solde pour calculer le delta a tracer.
      const prevBalanceResult = await client.query(
        `
        SELECT urb.quantity
        FROM user_reward_balances urb
        JOIN reward_catalog rc ON rc.id = urb.reward_id
        WHERE urb.user_id = $1 AND rc.code = $2
        `,
        [userId, rewardCode]
      );

      const previous = prevBalanceResult.rows[0]?.quantity ?? 0;

      // Upsert du nouveau solde pour le type de cadeau cible.
      const upsertBalanceResult = await client.query(
        `
        INSERT INTO user_reward_balances (user_id, reward_id, quantity, updated_at)
        SELECT $1, rc.id, $3, NOW()
        FROM reward_catalog rc
        WHERE rc.code = $2
        ON CONFLICT (user_id, reward_id)
        DO UPDATE SET quantity = EXCLUDED.quantity, updated_at = NOW()
        RETURNING reward_id
        `,
        [userId, rewardCode, quantity]
      );

      if (!upsertBalanceResult.rows[0]) {
        // Reward inconnu dans le catalogue: on saute proprement.
        continue;
      }

      // Journalisation du mouvement uniquement si variation reelle.
      const delta = quantity - previous;
      if (delta !== 0) {
        await client.query(
          `
          INSERT INTO user_reward_events (user_id, reward_id, delta_quantity, reason)
          VALUES ($1, $2, $3, $4)
          `,
          [userId, upsertBalanceResult.rows[0].reward_id, delta, "game-sync"]
        );
      }
    }

    // Tout est coherent, on valide.
    await client.query("COMMIT");
    return gameResult.rows[0];
  } catch (error) {
    // En cas d'erreur, aucune mise a jour partielle n'est conservee.
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Retourne les meilleurs scores pour le classement.
 * @param {number} [limit=20]
 * @returns {Promise<any[]>}
 */
export async function getTopScores(limit = 20) {
  const sql = `
    WITH ranked AS (
      SELECT
        g.id,
        g.score,
        g.level_reached,
        g.created_at,
        u.username,
        ROW_NUMBER() OVER (
          PARTITION BY COALESCE(g.user_id::text, CONCAT('guest-', g.id::text))
          ORDER BY g.score DESC, g.created_at ASC
        ) AS rn
      FROM games g
      LEFT JOIN users u ON u.id = g.user_id
    )
    SELECT id, score, level_reached, created_at, username
    FROM ranked
    WHERE rn = 1
    ORDER BY score DESC, created_at ASC
    LIMIT $1
  `;
  const result = await query(sql, [limit]);
  return result.rows;
}
