/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/routes/leaderboardRoutes.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Route publique de consultation du podium.
import { Router } from "express";
import { getLeaderboard } from "../controllers/leaderboardController.js";

const router = Router();

router.get("/", getLeaderboard);

export default router;
