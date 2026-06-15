<!-- EXPLICATION FICHIER: docs/11-guide-lecture-60min.md - Document de reference pour le projet. -->
# 10 - Guide de lecture du code en 60 minutes

Objectif: comprendre rapidement l'application sans se perdre dans les details.

## 0-10 min: Carte globale

1. Lire `README.md`
2. Ouvrir `backend/src/server.js`
3. Ouvrir `frontend/src/App.jsx`

But: identifier les points d'entree backend/frontend et les routes principales.

## 10-20 min: API backend

1. `backend/src/routes/authRoutes.js`
2. `backend/src/controllers/authController.js`
3. `backend/src/models/userModel.js`
4. `backend/src/middleware/authMiddleware.js`

But: comprendre inscription, connexion, JWT, controle d'acces.

## 20-30 min: Quiz et classement

1. `backend/src/routes/questionRoutes.js`
2. `backend/src/controllers/questionController.js`
3. `backend/src/models/questionModel.js`
4. `backend/src/controllers/leaderboardController.js`
5. `backend/src/models/gameModel.js`

But: comprendre le CRUD quiz admin et l'alimentation du podium.

## 30-45 min: Gameplay frontend

1. `frontend/src/pages/PlayPage.jsx`
2. `frontend/src/components/MahjongBoard.jsx`
3. `frontend/src/data/boardLayouts.js`
4. `frontend/src/data/quizQuestions.js`

But: comprendre generation du plateau, regles des tuiles libres, quiz, aides et progression.

## 45-55 min: Intégration front <-> API

1. `frontend/src/services/api.js`
2. `frontend/src/pages/AuthPage.jsx`
3. `frontend/src/pages/LeaderboardPage.jsx`
4. `frontend/src/pages/ProfilePage.jsx`

But: voir comment les pages consomment l'API et gerent le token local.

## 55-60 min: UI responsive

1. `frontend/src/styles.css`
2. Rechercher les classes:
   - `mobile-compact-panel`
   - `mobile-sticky-actions`
   - `mahjong-grid`

But: comprendre la strategie mobile/desktop et les zones sensibles du rendu.

## Checklist comprehension

- Je sais comment un JWT est cree et valide
- Je sais ou modifier une question quiz
- Je sais comment un score est persiste
- Je sais comment sont construits les plateaux
- Je sais ou intervenir pour le responsive mobile

## Exercices pratiques

1. Ajouter une question niveau 7 dans `frontend/src/data/quizQuestions.js`
2. Changer un layout dans `frontend/src/data/boardLayouts.js`
3. Ajouter une route API de stats (backend routes/controllers/models)
4. Afficher la nouvelle stats sur une page frontend
