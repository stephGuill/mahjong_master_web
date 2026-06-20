/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/controllers/authController.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Controleur d'authentification: inscription securisee avec verification email,
// connexion avec verrou email, lecture profil complet et emission de tokens JWT.
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import {
  consumeEmailVerificationToken,
  createEmailVerificationToken,
  createUser,
  findUserByEmail,
  findUserByUsername,
  findUserSnapshotById,
  touchLastLogin
} from "../models/userModel.js";
import { sendVerificationEmail } from "../services/mailService.js";

function isVerificationFallbackEnabled() {
  return String(process.env.ALLOW_VERIFICATION_LINK_IN_RESPONSE || "false") === "true";
}

function signSessionToken(user) {
  // JWT de session court: il n'embarque que les claims strictement utiles.
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "2h" }
  );
}

function buildVerificationToken(user) {
  // Token dedie a l'activation email, distinct du token de session.
  const jti = crypto.randomUUID();
  const token = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      purpose: "email-verification",
      jti
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.EMAIL_VERIFY_EXPIRES_IN || "24h" }
  );

  return { token, jti };
}

// Filtre les champs prives (password_hash, etc.) avant envoi au client.
// Seules les donnees necessaires a l'UI sont exposees.
function toPublicUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    best_score: user.best_score,
    email_verified_at: user.email_verified_at || null,
    // Progression metier: niveau, score cumule, nombre de parties.
    progress: user.progress || null,
    // Solde cadeaux courant pour restaurer l'inventaire apres reconnexion.
    rewards: user.rewards || []
  };
}

export async function register(req, res, next) {
  try {
    const { username, email, password } = req.body;

    // Validation minimale avant tout acces base de donnees.
    // Le mot de passe doit faire au moins 6 caracteres.
    if (!username || !email || !password || password.length < 6) {
      return res.status(400).json({ message: "Donnees invalides" });
    }

    const normalizedUsername = String(username).trim();
    // Normalisation email pour eviter les doublons casse-insensible.
    const normalizedEmail = String(email).trim().toLowerCase();

    const existingUsername = await findUserByUsername(normalizedUsername);
    if (existingUsername) {
      return res.status(409).json({ message: "Pseudo deja utilise" });
    }

    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      // 409 Conflict: l'email est deja associe a un compte.
      return res.status(409).json({ message: "Email deja utilise" });
    }

    // Facteur de cout 12: robuste contre le bruteforce en 2026.
    const passwordHash = await bcrypt.hash(password, 12);
    // createUser ouvre une transaction: user + progression + roles + cadeaux en un seul bloc.
    const user = await createUser({ username: normalizedUsername, email: normalizedEmail, passwordHash });

    const { token, jti } = buildVerificationToken(user);
    // Le jti est hashe avant persistence pour ne jamais stocker le token brut.
    const tokenHash = crypto.createHash("sha256").update(jti).digest("hex");
    const decoded = jwt.decode(token);
    const expiresAt = new Date((decoded.exp || 0) * 1000);

    await createEmailVerificationToken({ userId: user.id, tokenHash, expiresAt });

    // APP_URL configure l'origine frontend pour construire le lien cliquable de l'email.
    const appUrl = process.env.APP_URL || "http://localhost:5173";
    const verifyUrl = `${appUrl}/auth/verify-email?token=${encodeURIComponent(token)}`;

    // En prod envoi SMTP, en local fallback log du lien de verification.
    let emailDeliveryFailed = false;
    let emailDeliveryIssueCode = null;
    let verificationUrlFallback = null;
    try {
      await sendVerificationEmail({
        to: user.email,
        username: user.username,
        verifyUrl
      });
    } catch (mailError) {
      emailDeliveryFailed = true;
      emailDeliveryIssueCode = mailError?.code || "UNKNOWN";
      console.error("[auth.register] Email delivery failed:", mailError?.message || mailError);
      console.log("[mail-dev] Verification URL:", verifyUrl);
      if (isVerificationFallbackEnabled()) {
        verificationUrlFallback = verifyUrl;
      }
    }

    // On ne renvoie PAS de token de session ici: le compte n'est pas encore actif.
    // Le frontend doit inviter l'utilisateur a verifier son email.
    return res.status(201).json({
      message: emailDeliveryFailed
        ? emailDeliveryIssueCode === "SMTP_NOT_CONFIGURED"
          ? "Inscription reussie, mais l'email n'a pas pu etre envoye (SMTP non configure). Contacte l'administrateur."
          : "Inscription reussie, mais l'email n'a pas pu etre envoye. Utilise le lien de verification en log serveur."
        : "Inscription reussie. Verifie ton email pour activer ton compte.",
      emailVerificationRequired: true,
      emailDeliveryFailed,
      emailDeliveryIssueCode,
      verificationUrl: verificationUrlFallback
    });
  } catch (error) {
    if (error?.code === "23505") {
      if (String(error.constraint || "").includes("users_username_key")) {
        return res.status(409).json({ message: "Pseudo deja utilise" });
      }
      if (String(error.constraint || "").includes("users_email_key")) {
        return res.status(409).json({ message: "Email deja utilise" });
      }
      return res.status(409).json({ message: "Compte deja existant" });
    }
    return next(error);
  }
}

export async function verifyEmail(req, res, next) {
  try {
    // Accepte GET (lien email) et POST (appel JS). Corps prioritaire sur query string.
    const token = req.body?.token || req.query?.token;

    if (!token) {
      return res.status(400).json({ message: "Token de verification manquant" });
    }

    let payload;
    try {
      // Verification cryptographique du token de confirmation.
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(400).json({ message: "Token de verification invalide ou expire" });
    }

    // Verification du claim purpose pour distinguer ce token d'un token de session.
    if (payload.purpose !== "email-verification" || !payload.sub || !payload.jti) {
      return res.status(400).json({ message: "Token de verification invalide" });
    }

    // On rehash le jti pour retrouver l'entree en base sans stocker le token brut.
    const tokenHash = crypto.createHash("sha256").update(payload.jti).digest("hex");
    // consumeEmailVerificationToken marque used_at et active email_verified_at en une requete.
    const consumed = await consumeEmailVerificationToken({
      userId: Number(payload.sub),
      tokenHash
    });

    if (!consumed) {
      return res.status(400).json({ message: "Token de verification deja utilise ou invalide" });
    }

    const user = await findUserSnapshotById(Number(payload.sub));
    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    // Emission du token de session: le compte est maintenant actif.
    const sessionToken = signSessionToken(user);

    return res.json({
      message: "Email confirme, compte active.",
      token: sessionToken,
      // Vue publique complete avec progression et cadeaux initiaux.
      user: toPublicUser(user)
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email et mot de passe requis" });
    }

    // Meme message generique pour email inconnu et mauvais mot de passe:
    // evite l'enumeration de comptes (OWASP A07).
    const user = await findUserByEmail(String(email).trim().toLowerCase());
    if (!user) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    // Comparaison hash bcrypt: resiste au timing-attack par conception.
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    // Barriere de securite: on interdit la connexion avant activation email.
    if (!user.email_verified_at) {
      return res.status(403).json({
        message: "Confirme ton email avant de te connecter.",
        emailVerificationRequired: true
      });
    }

    // Mise a jour de last_login_at pour audit et support.
    await touchLastLogin(user.id);
    // Snapshot complet: progression + cadeaux pour restaurer l'etat UI au login.
    const snapshot = await findUserSnapshotById(user.id);
    const token = signSessionToken(snapshot);

    return res.json({ token, user: toPublicUser(snapshot) });
  } catch (error) {
    return next(error);
  }
}

export async function resendVerification(req, res, next) {
  try {
    const rawEmail = String(req.body?.email || "").trim().toLowerCase();
    if (!rawEmail) {
      return res.status(400).json({ message: "Email requis" });
    }

    const user = await findUserByEmail(rawEmail);
    if (!user) {
      // Reponse volontairement neutre pour eviter l'enumeration d'emails.
      return res.status(200).json({
        message: "Si un compte existe pour cet email, un nouveau lien de verification a ete envoye."
      });
    }

    if (user.email_verified_at) {
      return res.status(200).json({
        message: "Cet email est deja verifie. Tu peux te connecter maintenant."
      });
    }

    const { token, jti } = buildVerificationToken(user);
    const tokenHash = crypto.createHash("sha256").update(jti).digest("hex");
    const decoded = jwt.decode(token);
    const expiresAt = new Date((decoded.exp || 0) * 1000);

    await createEmailVerificationToken({ userId: user.id, tokenHash, expiresAt });

    const appUrl = process.env.APP_URL || "http://localhost:5173";
    const verifyUrl = `${appUrl}/auth/verify-email?token=${encodeURIComponent(token)}`;

    let emailDeliveryFailed = false;
    let emailDeliveryIssueCode = null;
    let verificationUrlFallback = null;

    try {
      await sendVerificationEmail({
        to: user.email,
        username: user.username,
        verifyUrl
      });
    } catch (mailError) {
      emailDeliveryFailed = true;
      emailDeliveryIssueCode = mailError?.code || "UNKNOWN";
      console.error("[auth.resendVerification] Email delivery failed:", mailError?.message || mailError);
      console.log("[mail-dev] Verification URL:", verifyUrl);
      if (isVerificationFallbackEnabled()) {
        verificationUrlFallback = verifyUrl;
      }
    }

    return res.status(200).json({
      message: emailDeliveryFailed
        ? "Le renvoi d'email a echoue. Utilise le lien de verification alternatif fourni."
        : "Email de verification renvoye. Verifie ta boite de reception.",
      emailDeliveryFailed,
      emailDeliveryIssueCode,
      verificationUrl: verificationUrlFallback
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

// Endpoint GET /api/auth/me: retourne le profil complet de l'utilisateur connecte.
// Utile au rechargement de page pour restaurer l'etat depuis le backend.
export async function me(req, res, next) {
  try {
    // req.user est injecte par requireAuth a partir du JWT.
    if (!req.user?.id) {
      return res.status(401).json({ message: "Token manquant" });
    }

    // Snapshot avec progression et cadeaux pour synchroniser l'UI.
    const snapshot = await findUserSnapshotById(req.user.id);
    if (!snapshot) {
      // Le compte a pu etre supprime depuis l'emission du token.
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    return res.json({ user: toPublicUser(snapshot) });
  } catch (error) {
    return next(error);
  }
}
