<!-- EXPLICATION FICHIER: docs/14-fiche-memo-2pages.md - Document de reference pour le projet. -->
# Fiche Memo - MAHJONG MASTER WEB (2 pages)

## Page 1 - Architecture + flux critiques

### Stack

- Frontend: React + Vite + CSS/Tailwind
- Backend: Node.js + Express
- DB: PostgreSQL
- Auth: JWT + bcrypt

### Arborescence mentale

- Front:
  - `frontend/src/main.jsx`: bootstrap React
  - `frontend/src/App.jsx`: router + shell UI
  - `frontend/src/pages/*`: pages
  - `frontend/src/components/MahjongBoard.jsx`: moteur de jeu
  - `frontend/src/services/api.js`: client HTTP
- Back:
  - `backend/src/server.js`: entrée API
  - `backend/src/routes/*`: endpoints
  - `backend/src/controllers/*`: logique HTTP
  - `backend/src/models/*`: SQL
  - `backend/src/middleware/authMiddleware.js`: auth/role

### Flux 1 - Connexion utilisateur

1. Front envoie `POST /api/auth/login`
2. `authController.login` vérifie email + mot de passe (bcrypt)
3. JWT signé renvoyé au front
4. Front stocke `mmw_token` + `mmw_user`

### Flux 2 - Partie et score

1. Fin de niveau côté `MahjongBoard`
2. Si token présent: `POST /api/games`
3. `gameController.postGame` crée la partie
4. `userModel.updateBestScore` met à jour le record

### Flux 3 - Podium

1. Front appelle `GET /api/leaderboard`
2. `leaderboardController.getLeaderboard`
3. `gameModel.getTopScores(limit)`
4. Retour trié par score

### Sécurité en place

- `helmet` (headers HTTP)
- `express-rate-limit` sur `/api`
- JWT obligatoire pour routes protégées
- Hash mot de passe bcrypt
- SQL paramétré (`$1`, `$2`...)

---

## Page 2 - Gameplay + maintenance rapide

### Règles gameplay (résumé)

- Tuile jouable: pas de tuile au-dessus + un côté libre
- Quiz: bonne réponse = ressources
- Ressources: joker, mélange, intuition, reprise
- Anti-blocage: auto-mélange

### Fichiers gameplay clés

- `frontend/src/components/MahjongBoard.jsx`
  - génération plateau
  - sélection/match
  - quiz/récompenses
  - undo/hint/shuffle
- `frontend/src/data/boardLayouts.js`
  - silhouettes de niveaux ASCII
- `frontend/src/data/quizQuestions.js`
  - banque de questions par niveau

### Mobile / responsive

- Grille tuiles calibrée mobile
- Barre sticky d’actions en bas
- Ligne contextuelle (blocage / coup précédent)

### Commandes utiles

```bash
# Front dev
cd frontend
npm run dev

# Front build
cd frontend
npm run build

# Back dev
cd backend
npm run dev
```

### Débogage rapide

- API KO: tester `/api/health`
- Erreur auth: vérifier `mmw_token` localStorage
- Podium vide: vérifier DB + table games
- Plateau bloqué: vérifier logique `isTileFree` et `countFreePairs`

### Où modifier quoi ?

- UI/Style: `frontend/src/styles.css`
- Navigation: `frontend/src/App.jsx`
- API côté front: `frontend/src/services/api.js`
- Endpoints: `backend/src/routes/*.js`
- Logique métier: `backend/src/controllers/*.js`
- SQL: `backend/src/models/*.js`

### Checklist avant livraison

- Build frontend OK
- Routes API testées (auth, games, leaderboard)
- Mobile lisible (plateau + sticky actions)
- Aucun secret en dur (JWT secret, DB URL)
