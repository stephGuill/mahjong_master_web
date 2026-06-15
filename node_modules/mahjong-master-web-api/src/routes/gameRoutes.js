// Route de soumission de partie protegee par authentification JWT.
import { Router } from "express";
import { getWorldCupRegistrationList, postGame, postWorldCupRegistration } from "../controllers/gameController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/worldcup/registrations", getWorldCupRegistrationList);
router.post("/worldcup/register", requireAuth, postWorldCupRegistration);
router.post("/", requireAuth, postGame);

export default router;
