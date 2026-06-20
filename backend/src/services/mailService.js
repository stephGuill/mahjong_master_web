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

/**
 * Envoie un email de verification de compte.
 * Si SMTP n'est pas configure, le lien est loggue pour les environnements locaux.
 * @param {{to:string, username:string, verifyUrl:string}} params
 * @returns {Promise<void>}
 */
export async function sendVerificationEmail({ to, username, verifyUrl }) {
  const transport = buildTransport();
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

  if (!transport) {
    if (isProductionRuntime()) {
      const error = new Error("SMTP non configure en production");
      error.code = "SMTP_NOT_CONFIGURED";
      throw error;
    }
    console.log("[mail-dev] Verification URL:", verifyUrl);
    return;
  }

  await sendMailWithFailover(transport, {
    from,
    to,
    subject,
    text,
    html
  });
}

/**
 * Envoie un email d'invitation de test a un ami.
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
  const transport = buildTransport();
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

  if (!transport) {
    if (isProductionRuntime()) {
      const error = new Error("SMTP non configure en production");
      error.code = "SMTP_NOT_CONFIGURED";
      throw error;
    }
    console.log("[mail-dev] Friend invite URL:", inviteUrl);
    return;
  }

  await sendMailWithFailover(transport, {
    from,
    to,
    subject,
    text,
    html
  });
}
