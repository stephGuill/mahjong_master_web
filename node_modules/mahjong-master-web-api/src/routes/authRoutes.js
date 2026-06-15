/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/routes/authRoutes.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Routes publiques d'authentification.
import { Router } from "express";
import { login, me, register, resendVerification, verifyEmail } from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/resend-verification", resendVerification);
router.get("/verify-email", verifyEmail);
router.post("/verify-email", verifyEmail);
router.get("/me", requireAuth, me);

export default router;
