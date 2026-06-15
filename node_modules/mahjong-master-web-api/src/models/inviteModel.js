/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/models/inviteModel.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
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
 * @param {{senderUserId:number, recipientEmail:string, tokenHash:string, expiresAt:Date, inviteMessage?:string|null, eventCode?:string|null, eventCountryCode?:string|null}} params
 * @returns {Promise<void>}
 */
export async function createFriendInvite({
  senderUserId,
  recipientEmail,
  tokenHash,
  expiresAt,
  inviteMessage,
  eventCode,
  eventCountryCode
}) {
  await query(
    `
    INSERT INTO friend_invites (
      sender_user_id,
      recipient_email,
      token_hash,
      expires_at,
      invite_message,
      event_code,
      event_country_code
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    `,
    [
      senderUserId,
      recipientEmail,
      tokenHash,
      expiresAt,
      inviteMessage || null,
      eventCode || null,
      eventCountryCode || null
    ]
  );
}

/**
 * Marque une invitation comme acceptee via son token hash.
 * @param {{tokenHash:string}} params
 * @returns {Promise<{id:number, event_code:string|null, event_country_code:string|null}|null>}
 */
export async function acceptFriendInvite({ tokenHash }) {
  const result = await query(
    `
    UPDATE friend_invites
    SET accepted_at = COALESCE(accepted_at, NOW())
    WHERE token_hash = $1
      AND expires_at > NOW()
    RETURNING id, event_code, event_country_code
    `,
    [tokenHash]
  );

  return result.rows[0] || null;
}

/**
 * Retourne les invitations pour la console admin avec filtres optionnels.
 * @param {{ eventCode?:string|null, eventCountryCode?:string|null, status?:string|null, limit?:number }} params
 * @returns {Promise<any[]>}
 */
export async function getInviteAdminList({ eventCode = null, eventCountryCode = null, status = null, limit = 100 }) {
  const predicates = [];
  const params = [];

  if (eventCode) {
    params.push(eventCode);
    predicates.push(`fi.event_code = $${params.length}`);
  }

  if (eventCountryCode) {
    params.push(eventCountryCode);
    predicates.push(`fi.event_country_code = $${params.length}`);
  }

  if (status === "accepted") {
    predicates.push("fi.accepted_at IS NOT NULL");
  } else if (status === "pending") {
    predicates.push("fi.accepted_at IS NULL");
  }

  params.push(Math.max(1, Math.min(Number(limit) || 100, 500)));
  const whereClause = predicates.length ? `WHERE ${predicates.join(" AND ")}` : "";

  const result = await query(
    `
    SELECT
      fi.id,
      fi.recipient_email,
      fi.invite_message,
      fi.event_code,
      fi.event_country_code,
      fi.expires_at,
      fi.accepted_at,
      fi.created_at,
      fi.sender_user_id,
      u.username AS sender_username,
      u.email AS sender_email
    FROM friend_invites fi
    JOIN users u ON u.id = fi.sender_user_id
    ${whereClause}
    ORDER BY fi.created_at DESC
    LIMIT $${params.length}
    `,
    params
  );

  return result.rows;
}
