/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/controllers/inviteController.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { countRecentInvites, createFriendInvite, acceptFriendInvite, getInviteAdminList } from "../models/inviteModel.js";
import { findUserSnapshotById } from "../models/userModel.js";
import { sendFriendInviteEmail } from "../services/mailService.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isFallbackDevEnabled() {
  const explicit = String(process.env.INVITE_DEV_FALLBACK || "").toLowerCase();
  if (explicit === "true") {
    return true;
  }
  if (explicit === "false") {
    return false;
  }
  return process.env.NODE_ENV !== "production";
}

function isSmtpTransportError(error) {
  return ["EAUTH", "ETIMEDOUT", "ESOCKET", "ECONNECTION", "SMTP_NOT_CONFIGURED"].includes(error?.code);
}

function normalizeEmails(input) {
  const source = Array.isArray(input) ? input : [input];
  return source
    .map((email) => String(email || "").trim().toLowerCase())
    .filter((email) => email.length > 0);
}

function normalizeEventCode(value) {
  const normalized = String(value || "").trim().toLowerCase();
  return normalized || null;
}

function normalizeCountryCode(value) {
  const normalized = String(value || "").trim().toUpperCase();
  if (!normalized) {
    return null;
  }
  return /^[A-Z]{3}$/.test(normalized) ? normalized : null;
}

function normalizeInviteStatus(value) {
  const normalized = String(value || "").trim().toLowerCase();
  return ["accepted", "pending"].includes(normalized) ? normalized : null;
}

function signInviteToken({ senderUserId, senderEmail, recipientEmail }) {
  const jti = crypto.randomUUID();
  const token = jwt.sign(
    {
      sub: senderUserId,
      senderEmail,
      recipientEmail,
      purpose: "friend-invite",
      jti
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.INVITE_EXPIRES_IN || "7d" }
  );

  return { token, jti };
}

/**
 * Envoie des invitations email aux amis d'un joueur connecte.
 * @param {import('express').Request & { user?: { id?: number, email?: string } }} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<import('express').Response|void>}
 */
export async function sendInvites(req, res, next) {
  try {
    if (!req.user?.id || !req.user?.email) {
      return res.status(401).json({ message: "Authentification requise" });
    }

    const rawRecipients = normalizeEmails(req.body?.recipients);
    const recipients = [...new Set(rawRecipients)].filter((email) => email !== req.user.email);
    const inviteMessage = String(req.body?.inviteMessage || "").slice(0, 240);
    const eventCode = normalizeEventCode(req.body?.eventCode);
    const eventCountryCode = normalizeCountryCode(req.body?.eventCountryCode);

    if (!recipients.length) {
      return res.status(400).json({ message: "Ajoute au moins un email destinataire different du tien" });
    }

    if (recipients.length > 8) {
      return res.status(400).json({ message: "Maximum 8 destinataires par envoi" });
    }

    const invalid = recipients.find((email) => !EMAIL_RE.test(email));
    if (invalid) {
      return res.status(400).json({ message: `Email invalide: ${invalid}` });
    }

    const maxPerHour = Number(process.env.INVITE_PER_HOUR || 30);
    const recentCount = await countRecentInvites(req.user.id);
    if (recentCount + recipients.length > maxPerHour) {
      return res.status(429).json({
        message: "Limite d'invitations atteinte pour cette heure. Reessaie plus tard."
      });
    }

    if (eventCode === "worldcup" && !eventCountryCode) {
      return res.status(400).json({ message: "Le pays du Mondial est requis pour cette invitation evenement." });
    }

    const appUrl = process.env.APP_URL || "http://localhost:5173";
    const sender = await findUserSnapshotById(req.user.id);
    const senderName = sender?.username || req.user.email;
    const fallbackEnabled = isFallbackDevEnabled();
    const previewLinks = [];

    for (const recipientEmail of recipients) {
      const { token, jti } = signInviteToken({
        senderUserId: req.user.id,
        senderEmail: req.user.email,
        recipientEmail
      });

      const tokenHash = crypto.createHash("sha256").update(jti).digest("hex");
      const decoded = jwt.decode(token);
      const expiresAt = new Date((decoded.exp || 0) * 1000);
      const inviteUrl = `${appUrl}/invite?token=${encodeURIComponent(token)}`;

      await createFriendInvite({
        senderUserId: req.user.id,
        recipientEmail,
        tokenHash,
        expiresAt,
        inviteMessage,
        eventCode,
        eventCountryCode
      });

      try {
        await sendFriendInviteEmail({
          to: recipientEmail,
          senderName,
          inviteUrl,
          inviteMessage,
          eventCode,
          eventCountryCode
        });
      } catch (mailError) {
        if (fallbackEnabled && isSmtpTransportError(mailError)) {
          previewLinks.push({
            recipientEmail,
            inviteUrl,
            errorCode: mailError.code || "UNKNOWN",
            eventCode,
            eventCountryCode
          });
          console.log("[invite-dev-fallback]", recipientEmail, inviteUrl, mailError.code || "UNKNOWN");
          continue;
        }
        throw mailError;
      }
    }

    if (previewLinks.length > 0) {
      return res.status(201).json({
        message: "Invitations preparees en mode fallback dev (SMTP indisponible). Utilise les liens ci-dessous pour tester.",
        sent: recipients.length,
        fallback: true,
        invitePreviewLinks: previewLinks,
        eventCode,
        eventCountryCode
      });
    }

    return res.status(201).json({
      message: "Invitations envoyees avec succes.",
      sent: recipients.length,
      eventCode,
      eventCountryCode
    });
  } catch (error) {
    if (error?.code === "EAUTH") {
      return res.status(502).json({
        message: "Echec SMTP: identifiants Gmail invalides. Utilise un mot de passe d'application Gmail (16 caracteres) puis redemarre l'API."
      });
    }

    if (error?.code === "ETIMEDOUT" || error?.code === "ESOCKET" || error?.code === "ECONNECTION") {
      return res.status(502).json({
        message: "Echec SMTP: serveur mail injoignable. Verifie SMTP_HOST/SMTP_PORT/SMTP_SECURE."
      });
    }

    if (error?.code === "SMTP_NOT_CONFIGURED") {
      return res.status(502).json({
        message: "Echec SMTP: configuration manquante en production. Verifie SMTP_HOST, SMTP_USER, SMTP_PASS et MAIL_FROM."
      });
    }

    return next(error);
  }
}

/**
 * Valide un lien d'invitation ami.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<import('express').Response|void>}
 */
export async function acceptInvite(req, res, next) {
  try {
    const token = req.body?.token || req.query?.token;
    if (!token) {
      return res.status(400).json({ message: "Token d'invitation manquant" });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(400).json({ message: "Lien d'invitation invalide ou expire" });
    }

    if (payload.purpose !== "friend-invite" || !payload.jti) {
      return res.status(400).json({ message: "Token d'invitation invalide" });
    }

    const tokenHash = crypto.createHash("sha256").update(payload.jti).digest("hex");
    const accepted = await acceptFriendInvite({ tokenHash });

    if (!accepted) {
      return res.status(400).json({ message: "Invitation deja utilisee ou expiree" });
    }

    return res.json({
      message: "Invitation validee. Tu peux maintenant tester le jeu.",
      recipientEmail: payload.recipientEmail || null,
      senderEmail: payload.senderEmail || null,
      eventCode: accepted.event_code || null,
      eventCountryCode: accepted.event_country_code || null
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * Retourne les invitations filtrees pour la console admin.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<import('express').Response|void>}
 */
export async function getAdminInvites(req, res, next) {
  try {
    const rows = await getInviteAdminList({
      eventCode: normalizeEventCode(req.query?.eventCode),
      eventCountryCode: normalizeCountryCode(req.query?.eventCountryCode),
      status: normalizeInviteStatus(req.query?.status),
      limit: req.query?.limit ? Number(req.query.limit) : 100
    });

    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}
