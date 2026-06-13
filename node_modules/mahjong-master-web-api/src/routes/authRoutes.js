// Routes publiques d'authentification.
import { Router } from "express";
import { login, me, register, verifyEmail } from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/verify-email", verifyEmail);
router.post("/verify-email", verifyEmail);
router.get("/me", requireAuth, me);

export default router;
