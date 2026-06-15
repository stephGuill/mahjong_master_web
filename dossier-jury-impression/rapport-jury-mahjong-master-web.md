<!-- EXPLICATION FICHIER: dossier-jury-impression/rapport-jury-mahjong-master-web.md - Document de reference pour le projet. -->
---
title: "Dossier Professionnel Jury - MAHJONG MASTER WEB"
author: "Projet APP_WEB_MAHJONG"
date: "2026-06-13"
lang: "fr-FR"
geometry: margin=2cm
fontsize: 11pt
---

<!-- markdownlint-disable -->

<div style="text-align:center; margin-top:1.2cm; margin-bottom:0.9cm; page-break-after: avoid;">

![Logo MAHJONG MASTER WEB](assets/logo-mahjong-master-web.svg)

# Dossier Professionnel de Soutenance

## MAHJONG MASTER WEB

Conception, architecture, developpement, securite, tests, deploiement et analyse complete du projet.

</div>

<div class="cover-note">

| Fiche projet | Valeur                                    |
| ------------ | ----------------------------------------- |
| Projet       | MAHJONG MASTER WEB                        |
| Type         | Application web full stack                |
| Domaine      | Serious game / edutainment                |
| Stack        | React, Express, Tailwind CSS, JWT, Docker |
| Dossier      | Version jury premium                      |
| Date         | 13/06/2026                                |
| Usage        | Soutenance orale et impression papier     |

</div>

## Bloc jury / candidat

| Champ       | Information                                     |
| ----------- | ----------------------------------------------- |
| Candidat    | Projet APP_WEB_MAHJONG                          |
| Formation   | Application web full stack                      |
| Specialite  | Frontend, backend, base de donnees, deploiement |
| Encadrant   | Jury technique et pedagogique                   |
| Document    | Dossier jury officiel                           |
| Version PDF | Premium final                                   |

> Ce dossier a ete redige pour servir de support de soutenance devant un jury technique et fonctionnel. Il privilegie la clarte, la traçabilite des choix et la lecture imprimee.

\newpage

# Preface

Ce dossier rassemble l'ensemble de la demarche projet autour de MAHJONG MASTER WEB. L'objectif n'est pas seulement de documenter ce qui a ete construit, mais aussi d'expliquer pourquoi les choix ont ete retenus, comment ils s'articulent entre eux, et dans quelle logique le projet peut continuer a evoluer.

L'approche retenue est volontairement structurée en blocs lisibles: analyse, cadrage, design, architecture, base de donnees, developpement, securite, tests et deploiement. Cette structure doit permettre au jury de comprendre rapidement la proposition de valeur, puis de verifier la solidite de l'implementation.

## Version

- Version dossier: 1.1 premium
- Date: 13/06/2026
- Cible: soutenance orale et support papier

\newpage

# Sommaire

> Le sommaire detaille est genere automatiquement lors de l'export PDF avec l'option `--toc --number-sections`.

## Plan general

1. Introduction
2. Presentation du projet
3. Etude de marche
4. Analyse SWOT
5. Benchmark concurrentiel
6. Cahier des charges
7. Pre production: UX, architecture de l'information
8. Identite visuelle et logo
9. Wireframe, maquette, prototypage
10. Base de donnees, MCD, MLD, MPD, DDL
11. Architecture technique et structure du site
12. Developpement: MVC, CRUD, JWT, routes
13. Securite applicative
14. Tests et assurance qualite
15. Deploiement (Render, AlwaysData, Docker)
16. Recherches et veille
17. Conclusion
18. Annexes
19. Ressources externes

\newpage

# 1. Introduction

Le projet MAHJONG MASTER WEB est une application web full stack qui combine deux univers complementaires:

- Le puzzle game de type Mahjong Solitaire.
- L'apprentissage progressif du developpement web par quiz integres au gameplay.

L'objectif de ce dossier est double:

- Montrer la maitrise d'une demarche projet complete, de l'analyse initiale au deploiement.
- Fournir un support professionnel presentable devant un jury, avec preuves techniques, schemas, tableaux, extraits de code et methodologie.

Ce document est redige pour etre:

- Lisible en soutenance (mode oral, lecture partielle).
- Pertinent en evaluation (mode jury, lecture analytique).
- Imprimable en A4 (mode rendu papier/PDF).

## 1.1 Problematique

Dans le domaine des applications ludiques educatives, beaucoup de solutions sont soit:

- Tres pedagogiques mais peu engageantes d'un point de vue jeu.
- Tres divertissantes mais sans reel apport de competences.

La problematique du projet est donc la suivante:

Comment concevoir une application qui maintient une boucle de jeu motivante tout en consolidant des connaissances techniques web, sans generer de friction cognitive excessive pour l'utilisateur?

## 1.2 Hypothese de reponse

Notre reponse repose sur quatre piliers:

- Une boucle de jeu simple, connue, progressive.
- Un systeme de quiz contextuel, non intrusif.
- Une architecture logicielle claire et evolutive (MVC + API REST).
- Une mise en production realiste (Docker + hebergement cloud).

## 1.3 Objectifs du dossier

- Presenter la valeur metier et pedagogique du produit.
- Justifier les choix techniques et UX.
- Demonstrer la conformite aux exigences: MVC, CRUD, JWT, routes, securites, React, Express, Tailwind, deploiement.
- Documenter les risques, limites, ameliorations et perspectives.

\newpage

# 2. Presentation du projet

## 2.1 Vision produit

MAHJONG MASTER WEB est un serious game web qui vise a transformer des sessions de jeu courtes en micro-sessions d'entrainement technique.

Le principe:

- Le joueur enchaine des niveaux de Mahjong.
- Certaines tuiles declenchent des quiz de developpement web.
- Les bonnes reponses debloquent des ressources utiles en partie (joker, intuition, melange, reprise).
- Les performances sont synchronisees en mode connecte (classement), tout en conservant une logique hors connexion pour l'accessibilite.

## 2.2 Valeur d'usage

### Pour le joueur

- Apprendre sans sensation de cours magistral.
- Beneficier de sessions courtes et repetables.
- Suivre sa progression dans le temps.

### Pour un contexte pedagogique

- Integrer l'application en atelier de revision.
- Proposer un support de gamification en bootcamp/ecole.
- Adapter la banque de questions par niveau.

### Pour un contexte projet web

- Demontrer une architecture full stack complete.
- Couvrir l'authentification, la persistence, les roles, et la securite.

## 2.3 Perimetre fonctionnel actuel

- Inscription / connexion utilisateur.
- Verification email avant activation du compte.
- Session via JWT.
- Jeu Mahjong simplifie avec tuiles quiz.
- Sauvegarde des scores et podium.
- Profil utilisateur.
- CRUD des questions (admin).
- Pages d'information (FAQ / legal).

## 2.4 Personas cibles

| Persona             | Besoin principal              | Frein principal            | Reponse projet                |
| ------------------- | ----------------------------- | -------------------------- | ----------------------------- |
| Etudiant dev 18-25  | Reviser vite                  | Ennui des quizz classiques | Gamification Mahjong          |
| Junior dev 22-30    | Pratiquer entre deux taches   | Fatigue cognitive          | Sessions courtes, progression |
| Joueur casual 16-40 | Se divertir                   | Complexite excessive       | Courbe de progression douce   |
| Formateur           | Support pedagogique modulable | Heterogeneite des niveaux  | Questions par niveaux         |

\newpage

# 3. Etude de marche

## 3.1 Contexte sectoriel

Le segment "edutainment" et "gamification de l'apprentissage" poursuit sa croissance, porte par:

- L'usage mobile omnipresent.
- Le besoin de micro-learning.
- La fatigue vis-a-vis des formats pedagogiques passifs.

Le casual gaming, de son cote, reste un secteur fort en retention, surtout lorsque:

- Les regles sont immediates.
- La progression est visible.
- Les recompenses sont frequentes.

L'innovation de MAHJONG MASTER WEB consiste a croiser ces deux dynamiques sans sacrifier la lisibilite produit.

## 3.2 Opportunite identifiee

Les applications de quiz web sont nombreuses. Les jeux Mahjong le sont aussi. Mais la combinaison structurante suivante reste peu exploitee:

- Puzzle solitaire + quiz technique contextualise + progression competences + classement.

Cette combinaison cree une proposition de valeur differenciante pour:

- Les apprenants en dev web.
- Les structures pedagogiques.
- Les communautes coding games.

## 3.3 Taille de marche qualitative (niveau projet)

Sans pretendre a une etude macro-financiere exhaustive, le potentiel projet est estime via:

- Le volume de profils en formation web.
- La popularite des formats courts de jeu mobile.
- Le besoin de contenus de revision ludiques.

Les signaux de traction potentielle:

- Interet eleve pour les quiz techniques sur reseaux sociaux.
- Popularite des applis de "streak" et progression quotidienne.
- Adoption recurrente des jeux de logique en usage nomade.

## 3.4 Risques marche

- Saturation de l'attention utilisateur.
- Cout d'acquisition sur mobile en concurrence forte.
- Exigence de contenu regulier (questions, niveaux, evenements).

## 3.5 Axes de mitigation

- Priorite a la retention organique (qualite boucle jeu).
- Positionnement niche (dev web francophone).
- Strategie communautaire (ecoles, forums, ateliers).

\newpage

# 4. Analyse SWOT

## 4.1 Forces

- Positionnement memorisable: Mahjong + quiz dev.
- Architecture full stack professionnalisante.
- Extensibilite naturelle via banque de questions.
- Mode online/offline facilitant l'adoption.

## 4.2 Faiblesses

- Equilibrage gameplay/pedagogie complexe.
- Dependance a la qualite du contenu quiz.
- Dette potentielle sur la couverture de tests automatises.

## 4.3 Opportunites

- Collaboration avec ecoles/bootcamps.
- Version entreprise (onboarding tech interne).
- Tournois thematiques (frontend week, API week).

## 4.4 Menaces

- Concurrence des apps de revision deja implantees.
- Evolution rapide des standards web (contenu a maintenir).
- Contraintes RGPD/cyber plus strictes dans le temps.

## 4.5 Matrice SWOT detaillee

| Interne / Externe | Positif                                           | Negatif                                           |
| ----------------- | ------------------------------------------------- | ------------------------------------------------- |
| Interne           | Concept hybride unique, code organise, UX mobile  | Maintenance contenu, charge de test               |
| Externe           | Demande de micro-learning, partenariats possibles | Concurrence casual + edtech, volatilite attention |

## 4.6 Strategie issue de la SWOT

- Capitaliser sur la force de differenciation produit.
- Renforcer la rigueur qualite/securite pour augmenter la confiance.
- Delivrer une roadmap de contenu trimestrielle.

\newpage

# 5. Benchmark concurrentiel

## 5.1 Objectif benchmark

Comprendre les bonnes pratiques de produits etablis afin de:

- Reprendre les mecaniques efficaces.
- Eviter les erreurs UX classiques.
- Positionner MAHJONG MASTER WEB de facon credible.

## 5.2 Produits de reference

| Produit      | Segment               | Force principale           | Limite observee                    |
| ------------ | --------------------- | -------------------------- | ---------------------------------- |
| Vita Mahjong | Puzzle game           | Lisibilite gameplay        | Faible orientation pedagogique     |
| Duolingo     | Apprentissage gamifie | Boucles motivation, streak | Pedagogie generaliste, pas dev web |
| Elevate      | Entrainement cognitif | Personnalisation niveau    | Univers moins orientee code        |

## 5.3 Grille comparee

| Critere                   | MMW           | Vita Mahjong | Duolingo          | Elevate  |
| ------------------------- | ------------- | ------------ | ----------------- | -------- |
| Puzzle visuel             | Oui           | Oui          | Non               | Non      |
| Quiz technique web        | Oui           | Non          | Partiel (langues) | Non      |
| Progression niveau        | Oui           | Oui          | Oui               | Oui      |
| Classement                | Oui           | Variable     | Oui               | Variable |
| Mode hors connexion       | Oui (partiel) | Oui          | Limite            | Limite   |
| Orientation formation dev | Forte         | Faible       | Faible            | Faible   |

## 5.4 Positionnement retenu

- "Le jeu de logique qui fait progresser en developpement web".
- Sessions courtes, competence mesurable, challenge ludique.

## 5.5 KPI cibles de comparaison

- Taux de completion niveau.
- Taux de bonne reponse quiz.
- Duree moyenne session.
- Taux de retour J+1 / J+7.

\newpage

# 6. Cahier des charges

## 6.1 Objectifs fonctionnels

1. Proposer un gameplay Mahjong simplifie et accessible.
2. Integrer un quiz dev web en mecanique de renforcement.
3. Permettre un mode connecte avec classement.
4. Maintenir un mode local de secours/hors connexion.
5. Assurer la conformite securite de base (auth, hash, CORS, limitation).

## 6.2 Exigences techniques imposees

- Frontend: React + Tailwind CSS.
- Backend: Express.
- Architecture: MVC.
- API: routes REST + CRUD.
- Auth: JWT Token.
- Securites: headers, rate limiting, hash password, controle role.
- Deploiement: Render / AlwaysData / Docker.

## 6.3 Exigences non fonctionnelles

- Responsive mobile/tablette/desktop.
- Temps de reponse API acceptable.
- Lisibilite interface.
- Maintenabilite du code.

## 6.4 Critere d'acceptation

| ID    | Critere                               | Verification                  |
| ----- | ------------------------------------- | ----------------------------- |
| AC-01 | Inscription utilisateur fonctionnelle | Test API + UI                 |
| AC-02 | Connexion JWT fonctionnelle           | Token recu + routes protegees |
| AC-03 | CRUD Questions admin operationnel     | POST/PUT/DELETE auth admin    |
| AC-04 | Partie jouable de bout en bout        | Test manuel gameplay          |
| AC-05 | Leaderboard accessible                | GET /api/leaderboard          |
| AC-06 | Pages legales accessibles             | Navigation front              |
| AC-07 | Build et deploiement possible         | Docker/Render                 |

## 6.5 Hors perimetre MVP

- Monetisation avancee.
- IA adaptive complete en temps reel.
- Multi-joueur synchrone temps reel.

\newpage

# 7. Pre production: UX et architecture de l'information

## 7.1 Sitemap

- /
- /play
- /leaderboard
- /auth
- /profile
- /faq
- /legal

## 7.2 Diagramme de navigation

```mermaid
flowchart TD
  A[Accueil] --> B[Jouer]
  A --> C[Podium]
  A --> D[Connexion Inscription]
  A --> E[FAQ]
  A --> F[RGPD]
  D --> G[Profil]
  B --> C
```

## 7.3 Diagramme d'utilisation

```mermaid
flowchart LR
  U[Joueur] --> U1[Jouer une partie]
  U --> U2[Repondre au quiz]
  U --> U3[Consulter podium]
  U --> U4[Creer un compte]
  U --> U5[Jouer hors connexion]

  A[Admin] --> A1[Creer question]
  A --> A2[Modifier question]
  A --> A3[Supprimer question]

  U4 --> API[(API JWT)]
  A1 --> API
  A2 --> API
  A3 --> API
```

## 7.4 Parcours utilisateur critique

Parcours principal cible:

1. Arrivee sur la home.
2. Lancement d'une partie rapidement.
3. Decouverte du mecanisme quiz.
4. Incitation a creer un compte pour sauvegarder/profiler son score.
5. Retour ulterieur via classement et progression.

## 7.5 UX decisions

- Priorite mobile first.
- Friction reduite sur l'entree en jeu.
- Feedback immediat (score, progression, aides).
- Interface claire, contrastes lisibles.

\newpage

# 8. Identite visuelle et logo

## 8.1 Direction artistique

- Univers: zen + tech ludique.
- Palette: jade, sable, or, encre.
- Typographies recommandees: titres expressifs + texte lisible.

## 8.2 Palette couleur

| Usage       | Couleur | Code    |
| ----------- | ------- | ------- |
| Primaire    | Jade    | #2E8B57 |
| Fond clair  | Sable   | #F5E6C8 |
| Accent      | Or      | #D4AF37 |
| Texte fonce | Encre   | #1E293B |

## 8.3 Principes UI

- Cartes arrondies et espaces respirants.
- Boutons action visibles et larges en mobile.
- Hierarchie visuelle claire pour lecture rapide.

## 8.4 Logo "MAHJONG MASTER WEB"

![Logo de marque](assets/logo-mahjong-master-web.svg)

### Concept

- Une tuile stylisee evoque l'univers Mahjong.
- Le symbole web `</>` inscrit l'ADN developpement.
- Le nom en capitales augmente la memorisation.

## 8.5 Regles d'usage logo

- Zone de protection minimale: hauteur de la lettre M autour du bloc.
- Ne pas deformer le ratio largeur/hauteur.
- Conserver contraste suffisant sur fond.

\newpage

# 9. Wireframe, maquette, prototypage

## 9.1 Wireframe gameplay (mobile first)

```mermaid
flowchart TB
  H[Header score niveau joker]
  G[Grille de tuiles]
  A[Actions aide quiz pause]
  H --> G --> A
```

## 9.2 Maquette fonctionnelle cible

- Header sticky (score, niveau, ressources).
- Grille responsive (4 colonnes mobile, 5 tablette, 6 desktop).
- Carte quiz contextuelle.
- Acces rapide aux sections leaderboard/profil/legal.

## 9.3 Prototype parcours

```mermaid
flowchart TD
  S[Start] --> N1[Niveau 1]
  N1 --> Q[Tuile quiz]
  Q -->|Bonne reponse| J[Joker +]
  Q -->|Mauvaise reponse| P[Penalite score]
  J --> W[Fin niveau]
  P --> W
  W --> N2[Niveau suivant]
```

## 9.4 Captures d'ecran a inserer (jury)

### Capture 01 - Accueil

![Capture accueil](assets/captures/capture-01-accueil.png)

### Capture 02 - Authentification

![Capture auth](assets/captures/capture-02-auth.png)

### Capture 03 - Plateau niveau 1

![Capture play](assets/captures/capture-03-plateau-niveau1.png)

### Capture 04 - Tuile quiz

![Capture quiz](assets/captures/capture-04-tuile-quiz.png)

### Capture 05 - Leaderboard

![Capture leaderboard](assets/captures/capture-05-leaderboard.png)

### Capture 06 - Profil

![Capture profil](assets/captures/capture-06-profil.png)

### Capture 07 - Legal RGPD

![Capture legal](assets/captures/capture-07-legal-rgpd.png)

### Capture 08 - Endpoint questions (preuve CRUD)

![Capture api questions](assets/captures/capture-08-crud-questions-admin.png)

### Capture 09 - Health API

![Capture health](assets/captures/capture-09-health-api-postman.png)

### Capture 10 - Config Render

![Capture render](assets/captures/capture-10-render-dashboard.png)

### Capture 11 - Architecture DB AlwaysData (preuve schema)

![Capture alwaysdata db](assets/captures/capture-11-alwaysdata-db.png)

### Capture 12 - Docker compose

![Capture docker](assets/captures/capture-12-docker-compose-up.png)

## 9.5 Qualite UX attendue

| Critere UX                  | Objectif | Mesure                     |
| --------------------------- | -------- | -------------------------- |
| Temps avant premiere action | < 10 sec | Test utilisateur           |
| Lisibilite mobile           | Elev ee  | Verification responsive    |
| Taux d'abandon niveau 1     | Faible   | Analytics gameplay         |
| Comprehension quiz          | Haute    | Taux bonne reponse initial |

\newpage

# 10. Base de donnees, MCD, MLD, MPD, DDL

## 10.1 MCD (conceptuel)

```mermaid
erDiagram
  USERS ||--o{ GAMES : joue
  USERS ||--o{ QUESTIONS : cree
  USERS ||--|| USER_PROGRESS : possede
  USERS ||--o{ USER_REWARD_EVENTS : genere
  USERS ||--o{ FRIEND_INVITES : envoie
  REWARD_CATALOG ||--o{ USER_REWARD_BALANCES : alimente

  USERS {
    int id
    string username
    string email
    string password_hash
    string role
    int best_score
  }

  GAMES {
    int id
    int user_id
    string mode
    int level_reached
    int score
    int duration_seconds
  }

  QUESTIONS {
    int id
    int level
    string question
    string option_a
    string option_b
    string option_c
    string option_d
    char correct_option
  }
```

## 10.2 MLD (relationnel)

- users(id PK, username UQ, email UQ, password_hash, role, best_score, ...)
- games(id PK, user_id FK -> users.id, mode, level_reached, score, ...)
- questions(id PK, level, question, option_a, option_b, option_c, option_d, correct_option, ...)
- user_progress(user_id PK/FK, current_level, max_level, total_score, ...)
- reward_catalog(id PK, code UQ, label)
- user_reward_balances(user_id FK, reward_id FK, quantity)
- user_reward_events(id PK, user_id FK, reward_id FK, delta_quantity, reason)
- email_verification_tokens(id PK, user_id FK, token_hash, expires_at, used_at)
- friend_invites(id PK, sender_user_id FK, recipient_email, token_hash, expires_at)

## 10.3 MPD (physique)

- Moteur SQL cible: MySQL/MariaDB dans le script schema actuel.
- Variante de connexion code: usage d'un client type PostgreSQL dans la couche config.

### Observation technique importante

Le depot contient un melange de references PostgreSQL et MySQL/MariaDB:

- `backend/sql/schema.sql` est ecrit en syntaxe MySQL (AUTO_INCREMENT, ENGINE=InnoDB, USE db).
- `backend/src/config/db.js` utilise un pool `pg` (client PostgreSQL).

Cette situation doit etre arbitree avant production pour garantir la coherence environnementale.

## 10.4 DDL (extrait)

```sql
CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT,
  username VARCHAR(80) NOT NULL,
  email VARCHAR(120) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'player',
  best_score INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;
```

## 10.5 Architecture de la base de donnees

```mermaid
flowchart LR
  API[Express API] --> Q[Query Layer Models]
  Q --> DB[(SQL Database)]
  DB --> IDX[Index score/level/date]
  DB --> SEC[Tokens verifies + hash]
```

## 10.6 AlwaysData (ligne directrice)

- Hebergement compatible MySQL ou PostgreSQL selon offre.
- Variables requises: `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `APP_URL`.
- Import du schema via phpMyAdmin ou client SQL.

\newpage

# 11. Architecture technique et structure du site

## 11.1 Architecture applicative

```mermaid
flowchart LR
  C[React Tailwind SPA] -->|HTTP REST| A[Express API]
  A -->|SQL| D[(Database)]
  A --> S[JWT + Bcrypt + Helmet + RateLimit]
```

## 11.2 Structure projet

```text
APP_WEB_MAHJONG/
  backend/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      services/
    sql/
  frontend/
    src/
      components/
      pages/
      services/
      data/
  docs/
  docker-compose.yml
  render.yaml
```

## 11.3 Architecture code runtime

- Point d'entree API: `backend/src/server.js`
- Point d'entree front: `frontend/src/main.jsx`
- Router front: `frontend/src/App.jsx`
- Client HTTP: `frontend/src/services/api.js`

## 11.4 Flux runtime - connexion

1. POST `/api/auth/login`
2. Validation credentials (bcrypt compare)
3. Emission JWT
4. Stockage token cote front
5. Utilisation token Bearer sur routes protegees

## 11.5 Flux runtime - partie + score

1. Partie locale sur composant gameplay.
2. Fin de niveau et calcul score.
3. POST `/api/games` si utilisateur authentifie.
4. Mise a jour best score + leaderboard.

## 11.6 Plan du site

| Zone        | Route        | Public/Prive   | Objectif                |
| ----------- | ------------ | -------------- | ----------------------- |
| Home        | /            | Public         | Presenter et lancer jeu |
| Play        | /play        | Public/Partiel | Gameplay principal      |
| Auth        | /auth        | Public         | Inscription/connexion   |
| Profile     | /profile     | Auth           | Progression compte      |
| Leaderboard | /leaderboard | Public         | Classement              |
| Legal       | /legal       | Public         | Infos juridiques        |
| FAQ         | /faq         | Public         | Assistance              |

\newpage

# 12. Developpement: MVC, CRUD, JWT, routes

## 12.1 MVC backend

Le backend suit une decomposition claire:

- Routes: declaration endpoints HTTP.
- Controllers: validation + orchestration metier.
- Models: acces SQL parametre.
- Middleware: securite transversale (auth/roles).

### Exemple route CRUD (questions)

```js
router.get("/", getQuestions);
router.post("/", requireAuth, requireAdmin, postQuestion);
router.put("/:id", requireAuth, requireAdmin, putQuestion);
router.delete("/:id", requireAuth, requireAdmin, removeQuestion);
```

### Exemple controleur (validation payload)

```js
if (!validatePayload(req.body)) {
  return res.status(400).json({ message: "Payload invalide" });
}
```

### Exemple model (SQL parametre)

```js
const result = await query("DELETE FROM questions WHERE id = $1 RETURNING id", [
  id,
]);
```

## 12.2 JWT token

### Generation

```js
return jwt.sign(
  { id: user.id, email: user.email, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || "2h" },
);
```

### Verification middleware

```js
const header = req.headers.authorization || "";
const token = header.startsWith("Bearer ") ? header.slice(7) : null;
const payload = jwt.verify(token, process.env.JWT_SECRET);
req.user = payload;
```

## 12.3 Routes API principales

| Methode  | Route                  | Protection   | Description        |
| -------- | ---------------------- | ------------ | ------------------ |
| POST     | /api/auth/register     | Publique     | Creation compte    |
| POST     | /api/auth/login        | Publique     | Connexion          |
| GET/POST | /api/auth/verify-email | Publique     | Activation email   |
| GET      | /api/auth/me           | Auth JWT     | Profil courant     |
| GET      | /api/questions         | Publique     | Liste questions    |
| POST     | /api/questions         | Auth + Admin | Creer question     |
| PUT      | /api/questions/:id     | Auth + Admin | Modifier question  |
| DELETE   | /api/questions/:id     | Auth + Admin | Supprimer question |
| POST     | /api/games             | Auth JWT     | Enregistrer score  |
| GET      | /api/leaderboard       | Publique     | Classement         |

## 12.4 Frontend React + Tailwind

- React Router pour le multi-pages SPA.
- Composants UI modularises.
- Service API centralise avec injection token.
- Styles via Tailwind et styles globaux.

### Exemple client API

```js
const token = localStorage.getItem("mmw_token");
if (token) headers.Authorization = `Bearer ${token}`;
```

## 12.5 Mecanique gameplay

- Generation de plateaux depuis layouts ASCII.
- Detection tuiles libres (regles Mahjong simplifiees).
- Gestion quiz et recompenses.
- Systeme anti-blocage (auto-melange).

\newpage

# 13. Securite applicative

## 13.1 Mesures en place

### Headers de securite

- `helmet()` active protections HTTP standard.

### CORS controle

- Origines autorisees parametrees via `CORS_ORIGIN`.
- Rejet des origines non whitelist.

### Rate limiting

- Limiteur global `/api` pour attenuer abus bruteforce/DoS basique.

### Authentification

- JWT signe via secret serveur.
- Verification token en middleware.

### Autorisation

- Garde `requireAdmin` pour endpoints sensibles (CRUD questions).

### Mots de passe

- Hash bcrypt avec cout 12.
- Aucun mot de passe en clair en base.

### Verification email

- Compte non actif tant que mail non confirme.
- Token de verification distinct du token session.

### SQL parametre

- Requetes parametrees dans modeles.

## 13.2 Menaces considerees

| Menace              | Niveau | Contremesure                   |
| ------------------- | ------ | ------------------------------ |
| Enumeration comptes | Moyen  | Message login generique        |
| Vol token client    | Moyen  | Expiration JWT + hygiene front |
| Injection SQL       | Eleve  | Parametrage SQL                |
| Abus API            | Moyen  | Rate limiting                  |
| CORS ouvert         | Moyen  | Liste origines                 |
| Compte non verifie  | Moyen  | Verification email obligatoire |

## 13.3 Plan d'amelioration securite

- Rotation JWT secret et gestion clef par environnement.
- Journalisation securite et alerting.
- Validation schema entree (Zod/Joi).
- Protection CSRF selon mode d'auth choisi.
- Politique backup/restauration chiffree.

## 13.4 Check-list OWASP simplifiee

- Controle acces: partiellement en place.
- Cryptographie: correcte pour mots de passe.
- Logging/monitoring: a renforcer.
- Configuration securisee: en progression.
- Validation entrees: encore perfectible.

\newpage

# 14. Tests et assurance qualite

## 14.1 Etat actuel

Le depot ne contient pas de suites de tests automatisees detectees (`*.test.*` / `*.spec.*`).

Cela implique:

- Une verification manuelle dominante aujourd'hui.
- Un risque de regression plus eleve lors des evolutions.

## 14.2 Strategie QA proposee

### Niveau 1: tests unitaires

- Controllers: validation statuts HTTP.
- Models: requetes SQL et gestion erreurs.
- Utils gameplay: fonctions de calcul tuiles libres.

### Niveau 2: tests integration API

- Auth (register/login/verify/me).
- Questions CRUD (admin).
- Games + leaderboard.

### Niveau 3: tests E2E front

- Parcours inscription -> verification -> connexion.
- Partie -> score -> leaderboard.
- Responsive mobile.

## 14.3 Jeu de tests manuel (extrait)

| ID   | Scenario                 | Donnee           | Resultat attendu           |
| ---- | ------------------------ | ---------------- | -------------------------- |
| T-01 | Register valide          | email unique     | 201 + verification requise |
| T-02 | Register email doublon   | meme email       | 409                        |
| T-03 | Login avant verification | user non verifie | 403                        |
| T-04 | Login valide             | user verifie     | token + user               |
| T-05 | GET me sans token        | none             | 401                        |
| T-06 | GET questions            | public           | 200 + liste                |
| T-07 | POST question sans admin | token player     | 403                        |
| T-08 | POST question admin      | token admin      | 201                        |
| T-09 | POST games token valide  | score payload    | 201/200                    |
| T-10 | GET leaderboard          | public           | 200 + tri score            |

## 14.4 Qualite front

- Verifier lisibilite sur smartphone.
- Verifier stabilite des interactions tuiles.
- Verifier recuperation erreur API (messages utilisateur).

## 14.5 Definition of done QA

Une fonctionnalite est acceptee si:

1. Tests manuels critiques reussis.
2. Logs erreur absents en scenario nominal.
3. Responsive valide sur 3 formats ecran.
4. Aucune regression sur auth/game/leaderboard.

\newpage

# 15. Deploiement et exploitation

## 15.1 Docker Compose (local/prod intermediaire)

Services definis:

- `db` (postgres image)
- `api` (backend)
- `web` (frontend)

Points forts:

- Reproductibilite environnement.
- Onboarding equipe rapide.
- Facilite de demonstration jury.

## 15.2 Render

Le fichier `render.yaml` configure le service backend Node.

Variables critiques a definir dans dashboard:

- `DATABASE_URL`
- `JWT_SECRET`
- `CORS_ORIGIN`
- `APP_URL`
- variables SMTP

## 15.3 AlwaysData

Scenario possible:

- Hebergement API Node (selon offre).
- Base SQL hebergee.
- Configuration env manuelle.

## 15.4 FILES.IO

Observation:

- FILES.IO est prioritairement un service de transfert de fichiers temporaires.
- Ce n'est pas une cible principale adaptee a l'hebergement applicatif complet frontend+API+DB.

Recommendation:

- Retenir Render/AlwaysData pour l'app.
- Utiliser FILES.IO seulement pour partage ponctuel de livrables.

## 15.5 CI/CD cible

- Push main -> build backend/front.
- Lint + tests automatiques (a mettre en place).
- Deploiement auto si pipeline vert.

## 15.6 Runbook exploitation (minimum)

1. Verifier endpoint `/api/health`.
2. Verifier connexion DB.
3. Verifier login admin.
4. Verifier leaderboard.
5. Verifier envoi mail verification.

\newpage

# 16. Recherches et veille

## 16.1 Axes de recherche utilises

- Gamification pedagogique.
- Bonnes pratiques JWT/Express.
- Modelisation SQL d'une progression joueur.
- UX mobile pour puzzle tactiles.

## 16.2 Decisions alimentees par veille

- Verification email obligatoire avant login.
- Separation claire route/controller/model.
- Limitation API globale.
- Priorite mobile dans la grille de jeu.

## 16.3 Veille technologique continue

- Evolutions React/Vite/Tailwind.
- Recommandations OWASP Node.js.
- Bonnes pratiques SQL indexing gameplay.

## 16.4 Indicateurs a suivre

- Temps de chargement page jeu.
- Erreurs API par endpoint.
- Conversion visiteur -> joueur inscrit.
- Retention J+1 / J+7.

\newpage

# 17. Conclusion

MAHJONG MASTER WEB demontre la realisation d'un projet web complet articulant:

- Vision produit claire.
- Experience utilisateur coherent e.
- Architecture technique professionnalisante.
- Bases de securite solides.
- Capacite de deploiement realiste.

Le dossier met en evidence les acquis et les points de progression:

## Acquis

- MVC + API REST + JWT + CRUD pleinement integres.
- Front React/Tailwind fonctionnel et responsive.
- Processus de deploiement et documentations disponibles.

## Points a renforcer

- Harmonisation definitive DB (MySQL ou PostgreSQL, choix unique).
- Mise en place d'une suite de tests automatises.
- Instrumentation analytics et monitoring production.

La trajectoire du projet est favorable pour une evolution vers:

- Version pedagogique enrichie (contenus adaptatifs).
- Version communautaire (tournois, classements saisonniers).
- Version professionnelle (tableaux de bord formateurs).

\newpage

# 18. Annexes

## 18.1 Annexe A - Extraits de code commentes

### A.1 Backend security bootstrap

```js
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes("*") ||
        allowedOrigins.includes(origin)
      ) {
        callback(null, true);
        return;
      }
      callback(new Error("Origin non autorisee par CORS"));
    },
  }),
);
```

### A.2 Limitation de debit API

```js
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
  }),
);
```

### A.3 Middleware JWT

```js
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Token manquant" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return res.status(403).json({ message: "Token invalide" });
  }
}
```

### A.4 API client front

```js
const API_URL = import.meta.env.VITE_API_URL || "/api";
const token = localStorage.getItem("mmw_token");
if (token) headers.Authorization = `Bearer ${token}`;
```

\newpage

## 18.2 Annexe B - Tableau complet des exigences vs implementation

| Exigence jury          | Niveau couverture | Preuve implementation                           |
| ---------------------- | ----------------- | ----------------------------------------------- |
| MVC                    | Couvert           | routes/controllers/models separes               |
| CRUD                   | Couvert           | CRUD questions admin                            |
| JWT Token              | Couvert           | login + middleware requireAuth                  |
| Routes                 | Couvert           | routes auth/questions/games/leaderboard/invites |
| Securites              | Couvert           | helmet, cors, rate limit, bcrypt, role admin    |
| React                  | Couvert           | frontend React + Router                         |
| Express                | Couvert           | API Node Express                                |
| Tailwind CSS           | Couvert           | frontend config tailwind                        |
| Deploiement Docker     | Couvert           | docker-compose + Dockerfiles                    |
| Deploiement Render     | Couvert           | render.yaml                                     |
| Deploiement AlwaysData | Partiel (guide)   | doc de parametrage                              |

\newpage

## 18.3 Annexe C - Plan de captures d'ecran soutenance

| N   | Capture                  | Objectif pedagogique            | Source    |
| --- | ------------------------ | ------------------------------- | --------- |
| 1   | Accueil                  | Montrer proposition de valeur   | Front     |
| 2   | Auth inscription         | Montrer entree utilisateur      | Front     |
| 3   | Verification email       | Montrer securite d'activation   | Front/API |
| 4   | Ecran jeu niveau 1       | Montrer gameplay                | Front     |
| 5   | Tuile quiz active        | Montrer mecanique apprentissage | Front     |
| 6   | Fin niveau score         | Montrer progression             | Front     |
| 7   | Leaderboard              | Montrer persistence + ranking   | Front/API |
| 8   | Profil utilisateur       | Montrer donnees compte          | Front/API |
| 9   | CRUD questions admin     | Montrer backoffice API          | API       |
| 10  | Test Postman /api/health | Montrer supervision simple      | API       |
| 11  | Docker compose up        | Montrer reproducibilite         | Infra     |
| 12  | Dashboard Render         | Montrer production              | Cloud     |
| 13  | Console SQL (schema)     | Montrer modelisation DB         | DB        |
| 14  | Legal / RGPD             | Montrer conformite info         | Front     |

\newpage

## 18.4 Annexe D - Cas de test detailes (60 cas)

### D.1 Authentification et compte

| ID    | Type | Action                 | Entree                        | Attendu        |
| ----- | ---- | ---------------------- | ----------------------------- | -------------- |
| D-001 | API  | register ok            | username,email,password valid | 201            |
| D-002 | API  | register mdp court     | password < 6                  | 400            |
| D-003 | API  | register email existe  | email deja base               | 409            |
| D-004 | API  | login email absent     | mauvais email                 | 401            |
| D-005 | API  | login mdp faux         | mauvais mdp                   | 401            |
| D-006 | API  | login avant verify     | compte non verifie            | 403            |
| D-007 | API  | verify token absent    | none                          | 400            |
| D-008 | API  | verify token invalide  | token random                  | 400            |
| D-009 | API  | verify ok              | token valide                  | 200 + JWT      |
| D-010 | API  | me sans token          | none                          | 401            |
| D-011 | API  | me token invalide      | bearer fake                   | 403            |
| D-012 | API  | me ok                  | token valide                  | 200 user       |
| D-013 | SEC  | brute force login      | 50 essais rapides             | limite/erreurs |
| D-014 | SEC  | CORS origine interdite | origin non whitelist          | reject         |
| D-015 | SEC  | JWT expire             | token vieux                   | 403            |

### D.2 Questions CRUD admin

| ID    | Type | Action                       | Entree            | Attendu    |
| ----- | ---- | ---------------------------- | ----------------- | ---------- |
| D-016 | API  | GET questions                | public            | 200        |
| D-017 | API  | GET questions level          | ?level=2          | 200 filtre |
| D-018 | API  | POST sans token              | payload complet   | 401        |
| D-019 | API  | POST token player            | payload complet   | 403        |
| D-020 | API  | POST admin payload vide      | {}                | 400        |
| D-021 | API  | POST admin ok                | payload complet   | 201        |
| D-022 | API  | PUT sans token               | id existant       | 401        |
| D-023 | API  | PUT admin id absent          | id inexistant     | 404        |
| D-024 | API  | PUT admin payload invalide   | champ manquant    | 400        |
| D-025 | API  | PUT admin ok                 | payload complet   | 200        |
| D-026 | API  | DELETE sans token            | id                | 401        |
| D-027 | API  | DELETE player                | id                | 403        |
| D-028 | API  | DELETE admin id absent       | id                | 404        |
| D-029 | API  | DELETE admin ok              | id                | 204        |
| D-030 | SEC  | Injection SQL field question | payload malicieux | neutralise |

### D.3 Gameplay local et progression

| ID    | Type | Action                    | Entree                 | Attendu             |
| ----- | ---- | ------------------------- | ---------------------- | ------------------- |
| D-031 | UI   | lancer niveau 1           | start                  | plateau genere      |
| D-032 | UI   | selection tuile non libre | click                  | refus visuel        |
| D-033 | UI   | selection paire valide    | 2 tuiles identiques    | suppression         |
| D-034 | UI   | selection paire invalide  | 2 tuiles diff          | feedback            |
| D-035 | UI   | tuile quiz                | click tile ?           | question affichee   |
| D-036 | UI   | quiz bonne reponse        | choix correct          | recompense          |
| D-037 | UI   | quiz mauvaise reponse     | choix faux             | penalite            |
| D-038 | UI   | anti blocage              | plus de paires         | auto melange        |
| D-039 | UI   | hint                      | bouton intuition       | proposition coup    |
| D-040 | UI   | undo                      | bouton reprise         | etat precedent      |
| D-041 | UI   | shuffle manuel            | bouton melange         | nouvelles positions |
| D-042 | UI   | fin niveau                | toutes tuiles retirees | niveau suivant      |
| D-043 | PERF | temps rendu plateau       | device moyen           | acceptable          |
| D-044 | UX   | lisibilite mobile         | 360px largeur          | correcte            |
| D-045 | UX   | lisibilite desktop        | 1440px largeur         | correcte            |

### D.4 Scores, leaderboard, profil

| ID    | Type | Action                  | Entree                 | Attendu         |
| ----- | ---- | ----------------------- | ---------------------- | --------------- |
| D-046 | API  | POST game sans token    | payload score          | 401             |
| D-047 | API  | POST game token ok      | payload score          | succes          |
| D-048 | API  | score negatif           | score < 0              | rejet/normalise |
| D-049 | API  | leaderboard public      | GET                    | 200             |
| D-050 | API  | leaderboard tri         | data multi users       | ordre desc      |
| D-051 | API  | profil user             | GET /me                | data complete   |
| D-052 | DB   | best_score update       | nouveau score > ancien | update          |
| D-053 | DB   | best_score stable       | nouveau score < ancien | conserve        |
| D-054 | UX   | fallback leaderboard    | API indispo            | message propre  |
| D-055 | SEC  | token altere sur /games | bearer modifie         | 403             |

### D.5 Infra et deploiement

| ID    | Type   | Action            | Entree             | Attendu       |
| ----- | ------ | ----------------- | ------------------ | ------------- |
| D-056 | DEVOPS | docker compose up | config standard    | 3 services up |
| D-057 | DEVOPS | /api/health local | GET                | ok true       |
| D-058 | CLOUD  | build render      | push main          | deploy ok     |
| D-059 | CLOUD  | vars manquantes   | pas de JWT_SECRET  | echec attendu |
| D-060 | CLOUD  | CORS prod         | origine front prod | accepte       |

\newpage

## 18.5 Annexe E - Backlog produit detaille

| Epic        | User Story                                      | Priorite | Statut  |
| ----------- | ----------------------------------------------- | -------- | ------- |
| Auth        | En tant que visiteur je cree un compte          | Haute    | Realise |
| Auth        | En tant que user je verifie mon email           | Haute    | Realise |
| Auth        | En tant que user je me connecte                 | Haute    | Realise |
| Game        | En tant que joueur je joue un niveau            | Haute    | Realise |
| Game        | En tant que joueur je reponds a un quiz         | Haute    | Realise |
| Game        | En tant que joueur je gagne des aides           | Haute    | Realise |
| Score       | En tant que joueur je sauvegarde un score       | Haute    | Realise |
| Leaderboard | En tant que joueur je vois le podium            | Haute    | Realise |
| Admin       | En tant qu'admin je gere les questions          | Haute    | Realise |
| Profile     | En tant que user je consulte mon profil         | Moyenne  | Realise |
| UX          | En tant que mobile user je joue confortablement | Haute    | Realise |
| Security    | En tant qu'admin je protege les endpoints       | Haute    | Realise |
| CI          | En tant qu'equipe je veux tests auto            | Haute    | A faire |
| Analytics   | En tant que product owner je vois retention     | Moyenne  | A faire |
| Content     | En tant que formateur je veux importer quiz CSV | Moyenne  | A faire |

\newpage

## 18.6 Annexe F - Registre des risques

| Risque                  | Probabilite | Impact | Plan de mitigation            |
| ----------------------- | ----------- | ------ | ----------------------------- |
| Incoherence moteur DB   | Moyenne     | Eleve  | Choix unique DB + migration   |
| Absence tests auto      | Elevee      | Eleve  | CI tests unit/integration     |
| Saturation contenu quiz | Moyenne     | Moyen  | process editorial trimestriel |
| Regressions gameplay    | Moyenne     | Moyen  | campagne tests scenario       |
| Erreurs config env prod | Moyenne     | Eleve  | check-list deploiement        |
| Vol token navigateur    | Faible      | Eleve  | expiration courte + hygiene   |
| CORS mal configure      | Moyenne     | Moyen  | env stricte + test preprod    |

\newpage

## 18.7 Annexe G - Exemples d'illustrations graphiques (Mermaid)

### G.1 Flux API de bout en bout

```mermaid
sequenceDiagram
  participant U as Utilisateur
  participant F as Front React
  participant A as API Express
  participant D as Database

  U->>F: Action login
  F->>A: POST /api/auth/login
  A->>D: SELECT user by email
  D-->>A: user row
  A-->>F: JWT + user
  F-->>U: Session ouverte
```

### G.2 Flux jeu + score

```mermaid
sequenceDiagram
  participant U as Joueur
  participant B as MahjongBoard
  participant API as API
  participant DB as DB

  U->>B: Termine niveau
  B->>API: POST /api/games (Bearer)
  API->>DB: INSERT game + update best_score
  DB-->>API: OK
  API-->>B: score confirme
```

### G.3 Architecture cible future

```mermaid
flowchart LR
  W[Web SPA] --> G[API Gateway]
  G --> AUTH[Auth Service]
  G --> GAME[Game Service]
  G --> QUIZ[Quiz Service]
  AUTH --> DB1[(User DB)]
  GAME --> DB2[(Game DB)]
  QUIZ --> DB3[(Quiz DB)]
```

\newpage

## 18.8 Annexe H - Journal de conformite RGPD (mode projet)

| Sujet                   | Etat        | Commentaire                  |
| ----------------------- | ----------- | ---------------------------- |
| Information utilisateur | Partiel     | Page legal presente          |
| Consentement explicite  | A renforcer | Clarifier cases consentement |
| Droit d'acces           | A prevoir   | endpoint export profil       |
| Droit suppression       | A prevoir   | endpoint delete account      |
| Minimisation data       | Correct     | champs necessaires seulement |
| Securite des donnees    | Correct     | hash + auth + roles          |
| Journal incidents       | A mettre    | procedure incident response  |

\newpage

## 18.9 Annexe I - Structure et plan du site (detail)

| Niveau | Route        | Composant principal     | Donnees                       |
| ------ | ------------ | ----------------------- | ----------------------------- |
| 1      | /            | HomePage                | statique + call to action     |
| 1      | /play        | PlayPage + MahjongBoard | state local + API optionnelle |
| 1      | /auth        | AuthPage                | API auth                      |
| 1      | /leaderboard | LeaderboardPage         | API leaderboard               |
| 1      | /profile     | ProfilePage             | API me + progression          |
| 1      | /faq         | FaqPage                 | contenu statique              |
| 1      | /legal       | LegalPage               | contenu statique              |
| 1      | /invite      | InvitePage              | API invites                   |

\newpage

## 18.10 Annexe J - Matrice de tra cabilite exigences

| Exigence           | Source besoin          | Composant code                  | Validation        |
| ------------------ | ---------------------- | ------------------------------- | ----------------- |
| Auth JWT           | Cahier des charges     | authController + middleware     | tests API         |
| CRUD Questions     | Admin contenu          | questionRoutes/controller/model | tests API         |
| Leaderboard        | Motivation utilisateur | leaderboard endpoints           | test manuel       |
| Responsive         | Usage mobile           | styles + composants             | test multi ecrans |
| Deploiement Docker | Reproductibilite       | docker-compose                  | run local         |
| Securite de base   | Qualite                | helmet/cors/rate-limit/bcrypt   | audit manuel      |

\newpage

## 18.11 Annexe K - Feuille de route 6 mois

| Mois | Objectif          | Livrable                     |
| ---- | ----------------- | ---------------------------- |
| M1   | Stabilisation QA  | suite tests API v1           |
| M2   | Harmonisation DB  | migration unique + scripts   |
| M3   | Telemetrie        | dashboard retention/erreurs  |
| M4   | Contenu quiz      | +200 questions niveaues      |
| M5   | Features sociales | saison + badges              |
| M6   | Offre pedagogique | export progression formateur |

\newpage

## 18.12 Annexe L - Script de demonstration soutenance (15 min)

1. Intro produit (1 min).
2. Navigation home -> play (2 min).
3. Partie avec quiz et ressources (3 min).
4. Connexion + profil + leaderboard (3 min).
5. API security + code MVC (3 min).
6. Deploiement Docker/Render + conclusion (3 min).

\newpage

## 18.13 Annexe M - Check-list impression PDF

- Sommaire numerote actif.
- Numerotation sections correcte.
- Images nettes (>= 1600 px large).
- Marges imprimeur valides.
- Contraste OK en noir et blanc.
- Orthographe et coherence terminologique.

\newpage

## 18.14 Annexe N - Glossaire technique (selection)

| Terme       | Definition courte                             |
| ----------- | --------------------------------------------- |
| API         | Interface de communication entre applications |
| MVC         | Separation Model / View / Controller          |
| JWT         | Jeton signe pour authentification             |
| CRUD        | Create Read Update Delete                     |
| CORS        | Controle origines autorisees                  |
| Rate limit  | Limitation du debit requetes                  |
| Hash bcrypt | Protection mot de passe                       |
| Responsive  | UI adaptee multi ecrans                       |
| CI/CD       | Integration et deploiement continus           |

\newpage

## 18.15 Annexe O - Ressources de maintenance code

- Conventions de branches.
- Convention de commit.
- Checklist PR.
- Variables d'environnement critiques.
- Definition of done.

Ces elements sont decrits et maintenus dans la documentation de structure de developpement.

\newpage

## 18.16 Annexe P - Exemple de fiche ecran (template)

### Ecran: PlayPage

- Objectif ecran:
- Profil utilisateur cible:
- Actions principales:
- Donnees affichees:
- Etats erreur/chargement:
- Criteres de reussite:
- Capture associee:

\newpage

## 18.17 Annexe Q - Exemple de fiche API endpoint (template)

### Endpoint: POST /api/auth/login

- Description:
- Auth requise:
- Payload:
- Reponses (200/400/401/500):
- Erreurs metier:
- Exemple requete:
- Exemple reponse:

\newpage

## 18.18 Annexe R - Plan de tests de non regression (template)

- Auth: register/login/me
- Gameplay: partie complete
- Quiz: bonne/mauvaise reponse
- Score: persistence + best score
- Leaderboard: tri et affichage
- Profile: affichage progression
- Legal/FAQ: accessibilite route

\newpage

## 18.19 Annexe S - Dossier preuves techniques a joindre

- Exports Postman.
- Captures SQL schema.
- Captures dashboards deploiement.
- Log de build frontend/backend.
- Evidence de responsive (3 resolutions).

\newpage

## 18.20 Annexe T - Annexes longues (fiches 1 a 20)

### Fiche 01 - Etude de marche detaillee

Le marche cible combine jeux casual et apprentissage web. Les usages dominants privilegient des sessions courtes, souvent mobile first, avec une attente forte de feedback immediat. Cette fiche formalise les hypotheses de traction et les limites de la niche initiale.

\newpage

### Fiche 02 - Cible utilisateurs

Le coeur de cible est constitue d'apprenants techniques entre 16 et 40 ans, avec segment principal 18-30. Les attentes convergent autour de la progression visible, de la simplicite de prise en main et d'une valeur pedagogique non punitive.

\newpage

### Fiche 03 - Proposition de valeur

Le produit propose de transformer des moments de jeu en progression competence. La boucle gameplay n'est pas interrompue brutalement par les quiz; elle est enrichie par un systeme de recompense qui conserve la motivation.

\newpage

### Fiche 04 - Positionnement concurrentiel

Le positionnement retenu est "serious casual": assez ludique pour fideliser, assez technique pour apprendre. Le projet evite la posture "cours de code" et adopte la posture "jeu qui entraine".

\newpage

### Fiche 05 - SWOT approfondi

Les forces internes (concept, architecture) contrebalancent des risques operationnels (contenu, tests). La strategie prioritaire consiste a fiabiliser la qualite logicielle tout en accelerant l'enrichissement des contenus.

\newpage

### Fiche 06 - Parcours MVP

Le MVP doit permettre une experience complete: decouverte, partie, inscription, verification email, connexion, score, classement. Cette coherence bout en bout prime sur la multiplication precoce des features.

\newpage

### Fiche 07 - Exigences de performance

Les objectifs initiaux privilegient la fluidite percue: chargement rapide, interactions reactives, transitions simples. La metrique cle est le temps avant premiere action utile.

\newpage

### Fiche 08 - Exigences de securite

Les standards minimaux (hash bcrypt, JWT signe, role admin, rate limit, CORS strict) sont indispensables des le MVP. Les renforcements futurs incluent validation schema stricte et observabilite securite.

\newpage

### Fiche 09 - Architecture backend

Le decoupage route/controller/model facilite maintenance et relecture. Le middleware centralise les controles transverses. Cette structure permet d'ajouter des endpoints sans detruire la lisibilite globale.

\newpage

### Fiche 10 - Architecture frontend

Le frontend React est organise en pages, composants, donnees et services. Cette separation rend explicite la frontiere entre presentation, logique de jeu et communication API.

\newpage

### Fiche 11 - Moteur gameplay

Le moteur de jeu gere generation de plateaux, regles de tuiles libres, comptage des paires et mecanismes d'aide. L'objectif est de limiter la frustration tout en conservant le challenge.

\newpage

### Fiche 12 - Mecanique quiz

Le quiz est un accelerateur de progression. Bonne reponse: avantage tactique; mauvaise reponse: cout mesurable mais non bloquant. Le design favorise l'apprentissage iteratif.

\newpage

### Fiche 13 - Persistence score

La persistence en mode connecte permet classement et progression durable. Le mode local garantit une experience continue en cas d'indisponibilite API.

\newpage

### Fiche 14 - Base de donnees

Le schema couvre utilisateurs, roles, progression, scores, quiz et tokens. La qualite de modelisation conditionne la fiabilite du produit a moyen terme.

\newpage

### Fiche 15 - MCD/MLD/MPD

La progression conceptuel -> logique -> physique clarifie les decisions. Elle facilite l'alignement entre besoin metier, structure relationnelle et implementation SQL.

\newpage

### Fiche 16 - DDL et scripts

Les scripts schema/seed assurent reproductibilite et onboarding. Ils doivent rester synchronises avec les modeles applicatifs pour eviter les divergences runtime.

\newpage

### Fiche 17 - Deploiement Docker

Docker simplifie demonstrations, integration et reprise d'environnement. Le couplage compose web/api/db permet des scenarios de validation rapides.

\newpage

### Fiche 18 - Deploiement cloud

Render fournit une voie de publication rapide. AlwaysData offre une alternative mutualisee. Le choix final depend des contraintes budget, DB et flexibilite ops.

\newpage

### Fiche 19 - Strategie tests

La priorite est d'introduire des tests automatises sur endpoints critiques et logique gameplay. Le but est de reduire les regressions lors des evolutions rapides.

\newpage

### Fiche 20 - Qualite continue

La qualite continue combine conventions de code, revues PR, tests et checklists de deploiement. Cette discipline augmente la robustesse percue par les utilisateurs.

\newpage

# 19. Ressources externes

## 19.1 Documentation technique

- React documentation: https://react.dev/
- Express documentation: https://expressjs.com/
- Tailwind CSS documentation: https://tailwindcss.com/docs
- JWT (RFC 7519): https://www.rfc-editor.org/rfc/rfc7519
- OWASP Top 10: https://owasp.org/www-project-top-ten/

## 19.2 Hebergement et infra

- Render docs: https://render.com/docs
- AlwaysData docs: https://help.alwaysdata.com/
- Docker docs: https://docs.docker.com/

## 19.3 SQL et modelisation

- PostgreSQL docs: https://www.postgresql.org/docs/
- MySQL docs: https://dev.mysql.com/doc/
- Mermaid docs (diagrams): https://mermaid.js.org/

## 19.4 Methodes projet

- Agile manifesto: https://agilemanifesto.org/
- Conventional commits: https://www.conventionalcommits.org/

\newpage

# 20. Synthese finale pour jury

MAHJONG MASTER WEB est un projet coherent et defendable en soutenance car il relie:

- Une proposition de valeur differenciante.
- Un socle technique complet et professionnalisant.
- Une demarche de conception documentee.
- Une trajectoire d'amelioration claire.

## Message final soutenance

Le projet ne se limite pas a "faire un jeu". Il met en pratique une chaine de valeur complete du developpement web moderne:

- Etude, cadrage, modelisation, implementation, securisation, validation, deploiement, documentation.

Ce dossier constitue une base solide pour convaincre un jury sur:

- La maitrise technique.
- La logique produit.
- La capacite a industrialiser progressivement l'application.
