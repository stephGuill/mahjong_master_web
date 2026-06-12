// Route de soumission de partie protegee par authentification JWT.
import { Router } from "express";
import { postGame } from "../controllers/gameController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", requireAuth, postGame);

export default router;
