/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/routes/gameRoutes.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Route de soumission de partie protegee par authentification JWT.
import { Router } from "express";
import { getWorldCupRegistrationList, postGame, postWorldCupRegistration } from "../controllers/gameController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/worldcup/registrations", getWorldCupRegistrationList);
router.post("/worldcup/register", requireAuth, postWorldCupRegistration);
router.post("/", requireAuth, postGame);

export default router;
