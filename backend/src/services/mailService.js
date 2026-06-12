import nodemailer from "nodemailer";

function buildTransport() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;

  if (!host || !user) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || "false") === "true",
    auth: {
      user,
      pass: process.env.SMTP_PASS || ""
    }
  });
}

/**
 * Envoie un email de verification de compte.
 * Si SMTP n'est pas configure, le lien est loggue pour les environnements locaux.
 * @param {{to:string, username:string, verifyUrl:string}} params
 * @returns {Promise<void>}
 */
export async function sendVerificationEmail({ to, username, verifyUrl }) {
  const transport = buildTransport();
  const from = process.env.MAIL_FROM || "no-reply@mahjong-master-web.local";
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
    console.log("[mail-dev] Verification URL:", verifyUrl);
    return;
  }

  await transport.sendMail({
    from,
    to,
    subject,
    text,
    html
  });
}

/**
 * Envoie un email d'invitation de test a un ami.
 * @param {{to:string, senderName:string, inviteUrl:string, inviteMessage?:string}} params
 * @returns {Promise<void>}
 */
export async function sendFriendInviteEmail({ to, senderName, inviteUrl, inviteMessage = "" }) {
  const transport = buildTransport();
  const from = process.env.MAIL_FROM || "no-reply@mahjong-master-web.local";
  const subject = `${senderName} t'invite a tester Mahjong Master Web`;
  const text = [
    `Bonjour,`,
    "",
    `${senderName} t'invite a tester Mahjong Master Web.`,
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
    <p><strong>${senderName}</strong> t'invite a tester Mahjong Master Web.</p>
    ${inviteMessage ? `<p><em>Message:</em> ${inviteMessage}</p>` : ""}
    <p>Lien d'invitation securise :</p>
    <p><a href="${inviteUrl}">${inviteUrl}</a></p>
    <p>Ce lien expire automatiquement. Ne partage pas ce lien publiquement.</p>
  `;

  if (!transport) {
    console.log("[mail-dev] Friend invite URL:", inviteUrl);
    return;
  }

  await transport.sendMail({
    from,
    to,
    subject,
    text,
    html
  });
}
