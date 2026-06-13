import { Router } from "express";
import { acceptInvite, sendInvites } from "../controllers/inviteController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

// Envoi d'invitations reserve aux joueurs connectes.
router.post("/send", requireAuth, sendInvites);

// Validation d'un lien d'invitation recu par email.
router.get("/accept", acceptInvite);
router.post("/accept", acceptInvite);

export default router;
