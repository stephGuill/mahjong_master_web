import { query } from "../config/db.js";

/**
 * Compte le nombre d'invitations envoyees par un user sur la derniere heure.
 * @param {number} senderUserId
 * @returns {Promise<number>}
 */
export async function countRecentInvites(senderUserId) {
  const result = await query(
    `
    SELECT COUNT(*)::int AS total
    FROM friend_invites
    WHERE sender_user_id = $1
      AND created_at > NOW() - INTERVAL '1 hour'
    `,
    [senderUserId]
  );

  return result.rows[0]?.total || 0;
}

/**
 * Cree une invitation ami en base.
 * @param {{senderUserId:number, recipientEmail:string, tokenHash:string, expiresAt:Date, inviteMessage?:string|null}} params
 * @returns {Promise<void>}
 */
export async function createFriendInvite({
  senderUserId,
  recipientEmail,
  tokenHash,
  expiresAt,
  inviteMessage
}) {
  await query(
    `
    INSERT INTO friend_invites (sender_user_id, recipient_email, token_hash, expires_at, invite_message)
    VALUES ($1, $2, $3, $4, $5)
    `,
    [senderUserId, recipientEmail, tokenHash, expiresAt, inviteMessage || null]
  );
}

/**
 * Marque une invitation comme acceptee via son token hash.
 * @param {{tokenHash:string}} params
 * @returns {Promise<boolean>}
 */
export async function acceptFriendInvite({ tokenHash }) {
  const result = await query(
    `
    UPDATE friend_invites
    SET accepted_at = COALESCE(accepted_at, NOW())
    WHERE token_hash = $1
      AND expires_at > NOW()
    RETURNING id
    `,
    [tokenHash]
  );

  return Boolean(result.rows[0]);
}
