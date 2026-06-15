/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/routes/questionRoutes.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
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
