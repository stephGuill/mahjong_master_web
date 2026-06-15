/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/models/userModel.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
import pool, { query } from "../config/db.js";

// Inventaire initial accorde a tout nouveau compte.
const DEFAULT_REWARDS = {
  joker: 1,
  shuffle: 2,
  intuition: 1,
  undo: 1
};

/**
 * Cree un nouvel utilisateur + son etat initial (roles, progression, cadeaux).
 * @param {{ username:string, email:string, passwordHash:string }} params
 * @returns {Promise<any>}
 */
export async function createUser({ username, email, passwordHash }) {
  // Client dedie pour garantir l'atomicite de la creation multi-tables.
  const client = await pool.connect();

  try {
    // Debut transaction: si une seule etape echoue, tout est annule.
    await client.query("BEGIN");

    // 1) Creation du compte principal.
    const userResult = await client.query(
      `
      INSERT INTO users (username, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id, username, email, role, best_score, email_verified_at, created_at
      `,
      [username, email, passwordHash]
    );

    const user = userResult.rows[0];

    // 2) Initialisation de la progression metier du joueur.
    await client.query(
      `
      INSERT INTO user_progress (user_id, current_level, max_level, total_score, total_games, total_duration_seconds)
      VALUES ($1, 1, 1, 0, 0, 0)
      ON CONFLICT (user_id) DO NOTHING
      `,
      [user.id]
    );

    // 3) Attribution du role par defaut via la table de jointure user_roles.
    await client.query(
      `
      INSERT INTO user_roles (user_id, role_id)
      SELECT $1, id FROM roles WHERE code = 'player'
      ON CONFLICT (user_id, role_id) DO NOTHING
      `,
      [user.id]
    );

    // 4) Initialisation des cadeaux persistants (joker, shuffle, etc.).
    for (const [code, quantity] of Object.entries(DEFAULT_REWARDS)) {
      await client.query(
        `
        INSERT INTO user_reward_balances (user_id, reward_id, quantity)
        SELECT $1, rc.id, $3
        FROM reward_catalog rc
        WHERE rc.code = $2
        ON CONFLICT (user_id, reward_id)
        DO UPDATE SET quantity = EXCLUDED.quantity, updated_at = NOW()
        `,
        [user.id, code, quantity]
      );
    }

    // Toutes les insertions sont valides, on confirme la transaction.
    await client.query("COMMIT");
    return user;
  } catch (error) {
    // Retour a un etat sain en cas d'erreur partielle.
    await client.query("ROLLBACK");
    throw error;
  } finally {
    // Liberation systematique de la connexion au pool.
    client.release();
  }
}

/**
 * Recherche un utilisateur par email.
 * @param {string} email
 * @returns {Promise<any|null>}
 */
export async function findUserByEmail(email) {
  // Requete utilisee par register/login, email normalise en amont.
  const result = await query("SELECT * FROM users WHERE email = $1", [email]);
  return result.rows[0] || null;
}

/**
 * Recherche un utilisateur par username.
 * @param {string} username
 * @returns {Promise<any|null>}
 */
export async function findUserByUsername(username) {
  const result = await query("SELECT * FROM users WHERE username = $1", [username]);
  return result.rows[0] || null;
}

/**
 * Recherche un utilisateur par id avec son etat de progression/cadeaux.
 * @param {number} userId
 * @returns {Promise<any|null>}
 */
export async function findUserSnapshotById(userId) {
  // Snapshot agrege pour alimenter l'espace profil sans surcharger le frontend.
  const userResult = await query(
    `
    SELECT id, username, email, role, best_score, email_verified_at, created_at, last_login_at
    FROM users
    WHERE id = $1
    `,
    [userId]
  );

  const user = userResult.rows[0];
  if (!user) {
    return null;
  }

  // Progression cumulative du joueur.
  const progressResult = await query(
    `
    SELECT current_level, max_level, total_score, total_games, total_duration_seconds, updated_at
    FROM user_progress
    WHERE user_id = $1
    `,
    [userId]
  );

  // Solde cadeaux courant, enrichi avec les libelles metier.
  const rewardsResult = await query(
    `
    SELECT rc.code, rc.label, urb.quantity
    FROM user_reward_balances urb
    JOIN reward_catalog rc ON rc.id = urb.reward_id
    WHERE urb.user_id = $1
    ORDER BY rc.code ASC
    `,
    [userId]
  );

  // Vue unique retournee au controleur auth/me.
  return {
    ...user,
    progress: progressResult.rows[0] || null,
    rewards: rewardsResult.rows
  };
}

/**
 * Cree un token de verification email en base.
 * @param {{ userId:number, tokenHash:string, expiresAt:Date }} params
 * @returns {Promise<void>}
 */
export async function createEmailVerificationToken({ userId, tokenHash, expiresAt }) {
  // On stocke un hash du token de verification, jamais le token brut.
  await query(
    `
    INSERT INTO email_verification_tokens (user_id, token_hash, expires_at)
    VALUES ($1, $2, $3)
    `,
    [userId, tokenHash, expiresAt]
  );
}

/**
 * Marque l'email utilisateur comme verifie si le token est valide.
 * @param {{ userId:number, tokenHash:string }} params
 * @returns {Promise<boolean>}
 */
export async function consumeEmailVerificationToken({ userId, tokenHash }) {
  // One-shot: token valide, non utilise, et non expire.
  const tokenResult = await query(
    `
    UPDATE email_verification_tokens
    SET used_at = NOW()
    WHERE user_id = $1
      AND token_hash = $2
      AND used_at IS NULL
      AND expires_at > NOW()
    RETURNING id
    `,
    [userId, tokenHash]
  );

  if (!tokenResult.rows[0]) {
    return false;
  }

  // Activation definitive du compte apres verification reussie.
  await query(
    `
    UPDATE users
    SET email_verified_at = COALESCE(email_verified_at, NOW()), updated_at = NOW()
    WHERE id = $1
    `,
    [userId]
  );

  return true;
}

/**
 * Met a jour le meilleur score d'un utilisateur.
 * @param {number} userId
 * @param {number} score
 * @returns {Promise<void>}
 */
export async function updateBestScore(userId, score) {
  // GREATEST evite tout ecrasement vers le bas du meilleur score historique.
  await query(
    `
    UPDATE users
    SET best_score = GREATEST(best_score, $2), updated_at = NOW()
    WHERE id = $1
    `,
    [userId, score]
  );
}

/**
 * Met a jour la date de derniere connexion.
 * @param {number} userId
 * @returns {Promise<void>}
 */
export async function touchLastLogin(userId) {
  // Trace la derniere connexion utile pour audit securite/support.
  await query("UPDATE users SET last_login_at = NOW(), updated_at = NOW() WHERE id = $1", [userId]);
}
