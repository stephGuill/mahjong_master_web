/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/services/mailService.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
import nodemailer from "nodemailer";

function isProductionRuntime() {
  return String(process.env.NODE_ENV || "").toLowerCase() === "production";
}

// ─── Brevo HTTP API (contourne les restrictions SMTP sur Render Free) ──────────

function isBrevoHttpApiConfigured() {
  return Boolean(process.env.BREVO_API_KEY);
}

/**
 * Envoie un email via l'API HTTP Brevo (v3).
 * Necessite uniquement BREVO_API_KEY et MAIL_FROM.
 * Fonctionne sur Render Free (port 443 jamais bloque, contrairement a SMTP 587/465).
 */
async function sendViaBrevoApi({ from, to, subject, text, html }) {
  const apiKey = process.env.BREVO_API_KEY;
  const body = {
    sender: { email: from },
    to: [{ email: to }],
    subject,
    textContent: text,
    htmlContent: html
  };

  const resp = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey
    },
    body: JSON.stringify(body)
  });

  if (!resp.ok) {
    const errBody = await resp.text();
    const err = new Error(`Brevo API error ${resp.status}: ${errBody}`);
    // Mappe les codes HTTP Brevo sur les codes d'erreur attendus par les controleurs.
    if (resp.status === 401 || resp.status === 403) {
      err.code = "EAUTH";
    } else if (resp.status >= 500) {
      err.code = "ECONNECTION";
    }
    throw err;
  }
}

// ─── SMTP classique via nodemailer (dev local ou hors Render) ─────────────────

function buildTransport() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;

  if (!host || !user) {
    return null;
  }

  return nodemailer.createTransport(buildTransportOptions({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || "false") === "true",
    user,
    pass: process.env.SMTP_PASS || ""
  }));
}

function buildTransportOptions({ host, port, secure, user, pass }) {
  return {
    host,
    port,
    secure,
    auth: {
      user,
      pass
    },
    connectionTimeout: Number(process.env.SMTP_CONNECTION_TIMEOUT_MS || 15000),
    greetingTimeout: Number(process.env.SMTP_GREETING_TIMEOUT_MS || 10000),
    socketTimeout: Number(process.env.SMTP_SOCKET_TIMEOUT_MS || 20000)
  };
}

function isTransportTimeoutError(error) {
  return ["ETIMEDOUT", "ESOCKET", "ECONNECTION"].includes(error?.code);
}

async function sendMailWithFailover(primaryTransport, message) {
  try {
    await primaryTransport.sendMail(message);
    return;
  } catch (error) {
    const host = String(process.env.SMTP_HOST || "").toLowerCase();
    const primaryPort = Number(process.env.SMTP_PORT || 587);
    const primarySecure = String(process.env.SMTP_SECURE || "false") === "true";

    const canRetryWithGmail465 =
      host === "smtp.gmail.com" &&
      isTransportTimeoutError(error) &&
      primaryPort === 587 &&
      primarySecure === false;

    if (!canRetryWithGmail465) {
      throw error;
    }

    const fallbackTransport = nodemailer.createTransport(
      buildTransportOptions({
        host,
        port: 465,
        secure: true,
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS || ""
      })
    );

    await fallbackTransport.sendMail(message);
  }
}

// ─── Dispatcher principal ─────────────────────────────────────────────────────

/**
 * Envoie un email via Brevo API (si BREVO_API_KEY est defini) ou SMTP (fallback).
 * En dev sans aucune config mail, logue le lien en console.
 */
async function dispatchMail({ from, to, subject, text, html }) {
  // Priorite 1: API HTTP Brevo (recommande pour Render, aucun port bloque).
  if (isBrevoHttpApiConfigured()) {
    await sendViaBrevoApi({ from, to, subject, text, html });
    return;
  }

  // Priorite 2: SMTP classique (dev local, ou environnement sans restriction de port).
  const transport = buildTransport();
  if (transport) {
    await sendMailWithFailover(transport, { from, to, subject, text, html });
    return;
  }

  // Priorite 3: Aucune config mail — mode dev uniquement.
  if (isProductionRuntime()) {
    const error = new Error("SMTP non configure en production");
    error.code = "SMTP_NOT_CONFIGURED";
    throw error;
  }
  // Pas de throw: le callsite gere le log du lien.
}

/**
 * Envoie un email de verification de compte.
 * Utilise l'API HTTP Brevo si BREVO_API_KEY est defini (recommande sur Render).
 * Sinon SMTP classique, sinon log dev.
 * @param {{to:string, username:string, verifyUrl:string}} params
 * @returns {Promise<void>}
 */
export async function sendVerificationEmail({ to, username, verifyUrl }) {
  const from = process.env.MAIL_FROM || process.env.SMTP_USER || "no-reply@mahjong-master-web.local";
  const subject = "Confirme ton inscription - Mahjong Master Web";
  const text = [
    `Bonjour ${username},`,
    "",
    "Merci pour ton inscription.",
    "Confirme ton email en cliquant sur ce lien :",
    verifyUrl,
    "",
    "Si tu n'es pas a l'origine de cette demande, ignore cet email."
  ].join("\n");

  const html = `
    <p>Bonjour <strong>${username}</strong>,</p>
    <p>Merci pour ton inscription.</p>
    <p>Confirme ton email en cliquant sur ce lien :</p>
    <p><a href="${verifyUrl}">${verifyUrl}</a></p>
    <p>Si tu n'es pas a l'origine de cette demande, ignore cet email.</p>
  `;

  const noConfig = !isBrevoHttpApiConfigured() && !buildTransport();
  if (noConfig) {
    if (isProductionRuntime()) {
      const error = new Error("SMTP non configure en production");
      error.code = "SMTP_NOT_CONFIGURED";
      throw error;
    }
    console.log("[mail-dev] Verification URL:", verifyUrl);
    return;
  }

  await dispatchMail({ from, to, subject, text, html });
}

/**
 * Envoie un email d'invitation de test a un ami.
 * Utilise l'API HTTP Brevo si BREVO_API_KEY est defini (recommande sur Render).
 * @param {{to:string, senderName:string, inviteUrl:string, inviteMessage?:string, eventCode?:string|null, eventCountryCode?:string|null}} params
 * @returns {Promise<void>}
 */
export async function sendFriendInviteEmail({
  to,
  senderName,
  inviteUrl,
  inviteMessage = "",
  eventCode = null,
  eventCountryCode = null
}) {
  const from = process.env.MAIL_FROM || process.env.SMTP_USER || "no-reply@mahjong-master-web.local";
  const isWorldCup = eventCode === "worldcup";
  const worldCupTag = isWorldCup ? ` - Special Mondial ${eventCountryCode || ""}`.trim() : "";
  const subject = isWorldCup
    ? `${senderName} t'invite au defi nations Mahjong Master Web${worldCupTag}`
    : `${senderName} t'invite a tester Mahjong Master Web`;
  const text = [
    `Bonjour,`,
    "",
    isWorldCup
      ? `${senderName} t'invite au mode Special Mondial de Mahjong Master Web${eventCountryCode ? ` pour jouer sous les couleurs ${eventCountryCode}` : ""}.`
      : `${senderName} t'invite a tester Mahjong Master Web.`,
    inviteMessage ? `Message: ${inviteMessage}` : "",
    "",
    "Lien d'invitation securise :",
    inviteUrl,
    "",
    "Ce lien expire automatiquement.",
    "Ne partage pas ce lien publiquement."
  ].filter(Boolean).join("\n");

  const html = `
    <p>Bonjour,</p>
    <p><strong>${senderName}</strong> t'invite ${isWorldCup ? `au <strong>mode Special Mondial</strong>${eventCountryCode ? ` pour jouer sous les couleurs <strong>${eventCountryCode}</strong>` : ""}` : "a tester Mahjong Master Web"}.</p>
    ${inviteMessage ? `<p><em>Message:</em> ${inviteMessage}</p>` : ""}
    <p>Lien d'invitation securise :</p>
    <p><a href="${inviteUrl}">${inviteUrl}</a></p>
    <p>Ce lien expire automatiquement. Ne partage pas ce lien publiquement.</p>
  `;

  const noConfig = !isBrevoHttpApiConfigured() && !buildTransport();
  if (noConfig) {
    if (isProductionRuntime()) {
      const error = new Error("SMTP non configure en production");
      error.code = "SMTP_NOT_CONFIGURED";
      throw error;
    }
    console.log("[mail-dev] Friend invite URL:", inviteUrl);
    return;
  }

  await dispatchMail({ from, to, subject, text, html });
}
