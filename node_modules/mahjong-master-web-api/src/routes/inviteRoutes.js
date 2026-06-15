/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/routes/inviteRoutes.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
import { Router } from "express";
import { acceptInvite, getAdminInvites, sendInvites } from "../controllers/inviteController.js";
import { requireAdmin, requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

// Envoi d'invitations reserve aux joueurs connectes.
router.post("/send", requireAuth, sendInvites);
router.get("/admin", requireAuth, requireAdmin, getAdminInvites);

// Validation d'un lien d'invitation recu par email.
router.get("/accept", acceptInvite);
router.post("/accept", acceptInvite);

export default router;
