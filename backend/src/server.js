/**
 * EXPLICATION FICHIER:
 * - Chemin: backend/src/server.js
 * - Role: Contient la logique principale liee a ce module.
 * - Note: Les commentaires dans ce fichier decrivent les blocs importants pour faciliter la maintenance.
 */
// Point d'entree de l'API Express: configuration globale middleware + routes metier.
import express from "express";
import { createServer } from "node:http";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import { Server as SocketIOServer } from "socket.io";
import authRoutes from "./routes/authRoutes.js";
import questionRoutes from "./routes/questionRoutes.js";
import gameRoutes from "./routes/gameRoutes.js";
import leaderboardRoutes from "./routes/leaderboardRoutes.js";
import inviteRoutes from "./routes/inviteRoutes.js";
import { registerTournamentRealtime } from "./realtime/tournamentHub.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;
const httpServer = createServer(app);

// Accepte une liste d'origines separees par virgules pour faciliter les deploiements
// (ex: Netlify + localhost). Si la liste est vide, on reste permissif en developpement.
const allowedOrigins = String(process.env.CORS_ORIGIN || "*")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Securite HTTP, CORS et parsing JSON pour toutes les routes API.
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Origin non autorisee par CORS"));
    }
  })
);
app.use(express.json({ limit: "1mb" }));

// Limiteur de requetes global sur le namespace /api.
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200
  })
);

app.get("/", (req, res) => {
  res.json({ ok: true, service: "mahjong-master-web-api", health: "/api/health" });
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "mahjong-master-web-api" });
});

// Branches fonctionnelles de l'API.
app.use("/api/auth", authRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/games", gameRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/invites", inviteRoutes);

// Middleware de gestion d'erreur centralise.
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || "Internal server error";
  res.status(status).json({ message });
});

const io = new SocketIOServer(httpServer, {
  cors: {
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Origin non autorisee par Socket.IO"));
    }
  }
});

registerTournamentRealtime(io);

httpServer.listen(port, () => {
  console.log(`API listening on port ${port}`);
});
