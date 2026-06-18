/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/middleware/authMiddleware.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Middlewares de securite: verification JWT puis verification de role.
import jwt from "jsonwebtoken";

const sessionJwtSecret =
  process.env.JWT_SECRET || "c3d7e9f4a2b1d6c8e5f7a9b2c4d6e8f0a1b3c5d7e9f1a3b5c7d9e1f3a5b7c9d";

/**
 * Verifie la presence/validite d'un JWT Bearer et attache le payload a req.user.
 * @param {import('express').Request & { user?: any }} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {void}
 */
export function requireAuth(req, res, next) {
  // Le token est attendu au format: Authorization: Bearer <token>.
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Token manquant" });
  }

  try {
    // Si le token est valide, on expose le payload utilisateur a la requete.
    const payload = jwt.verify(token, sessionJwtSecret);
    req.user = payload;
    return next();
  } catch {
    return res.status(403).json({ message: "Token invalide" });
  }
}

/**
 * Verifie que l'utilisateur authentifie possede le role administrateur.
 * @param {import('express').Request & { user?: { role?: string } }} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {void}
 */
export function requireAdmin(req, res, next) {
  // Ce garde-fou limite certaines routes (CRUD questions) au role admin.
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Acces refuse" });
  }
  return next();
}
