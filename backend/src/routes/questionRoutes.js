// Routes des questions: lecture ouverte, ecriture reservee aux admins authentifies.
import { Router } from "express";
import {
  getQuestions,
  postQuestion,
  putQuestion,
  removeQuestion
} from "../controllers/questionController.js";
import { requireAdmin, requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getQuestions);
router.post("/", requireAuth, requireAdmin, postQuestion);
router.put("/:id", requireAuth, requireAdmin, putQuestion);
router.delete("/:id", requireAuth, requireAdmin, removeQuestion);

export default router;
