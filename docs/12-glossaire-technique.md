<!-- EXPLICATION FICHIER: docs/12-glossaire-technique.md - Document de reference pour le projet. -->
# 11 - Glossaire technique (niveau debutant)

Ce glossaire explique les termes utilises dans le projet MAHJONG MASTER WEB.

## API

Interface de communication entre le frontend et le backend.
Dans ce projet, le frontend appelle des routes comme `/api/auth/login` ou `/api/leaderboard`.

## Backend

Partie serveur de l'application.
Ici: Node.js + Express + PostgreSQL.
Role: authentifier, lire/ecrire les scores, gerer les questions quiz.

## Frontend

Partie visible cote navigateur.
Ici: React + Vite + Tailwind/CSS.
Role: afficher l'interface, gerer les interactions de jeu, appeler l'API.

## Route (API)

URL exposee par le backend pour une action precise.
Exemples:

- `POST /api/auth/register`
- `POST /api/games`
- `GET /api/leaderboard`

## Controller

Fonction qui recoit la requete HTTP et applique la logique metier.
Dans le projet: fichiers `backend/src/controllers/*.js`.

## Model

Couche d'acces aux donnees (SQL).
Dans le projet: fichiers `backend/src/models/*.js`.

## Middleware

Fonction intermediaire executee avant le controller.
Exemples ici:

- verification du JWT (`requireAuth`)
- verification du role admin (`requireAdmin`)

## JWT (JSON Web Token)

Jeton signe contenant l'identite utilisateur.
Utilise pour rester connecte sans renvoyer email/mot de passe a chaque requete.

## Bearer Token

Format d'envoi du JWT dans l'en-tete HTTP:
`Authorization: Bearer <token>`

## Hash de mot de passe

Transformation irreversible d'un mot de passe (ex: bcrypt).
On stocke le hash, jamais le mot de passe brut.

## CORS

Regle de securite navigateur qui controle quelles origines peuvent appeler l'API.
Dans ce projet: parametre `CORS_ORIGIN`.

## Rate limiting

Protection anti-abus: limite le nombre de requetes sur une periode.
Dans ce projet: `express-rate-limit` sur `/api`.

## Helmet

Middleware Express qui ajoute des en-tetes de securite HTTP.

## Payload

Donnees envoyees dans le corps d'une requete HTTP (JSON).
Exemple: `{ email, password }` pour login.

## HTTP status codes

Codes de reponse serveur:

- `200`: succes
- `201`: ressource creee
- `400`: requete invalide
- `401`: non authentifie
- `403`: acces refuse
- `404`: introuvable
- `500`: erreur serveur

## localStorage

Stockage local dans le navigateur.
Ici, il sert a garder:

- `mmw_token`
- `mmw_user`
- `mmw_best_local`

## React component

Bloc UI reutilisable (fonction React qui retourne du JSX).
Exemple: `MahjongBoard`, `AuthPage`, `HomePage`.

## JSX

Syntaxe qui ressemble a du HTML dans du JavaScript (React).

## Hook React

Fonction speciale React pour gerer etat/effets.
Dans ce projet:

- `useState`: etat local
- `useEffect`: effets (chargement API, sync)
- `useMemo`: calcul memoise
- `useRef`: valeur persistante sans rerender

## State

Etat local d'un composant React.
Exemple dans `MahjongBoard`: niveau, score, tuiles, aides.

## Rerender

Recalcul de l'affichage React quand le state change.

## Memoization

Technique pour eviter des recalculs inutiles.
Ici via `useMemo` pour des valeurs derivees (ex: paires libres).

## StrictMode (React)

Mode de verification en developpement qui aide a detecter des problemes potentiels.

## Vite

Outil de build/dev server frontend rapide.
Commandes typiques:

- `npm run dev`
- `npm run build`

## Build

Compilation/optimisation pour production.
Dans ce projet: bundle JS/CSS genere dans `frontend/dist`.

## Responsive design

Interface qui s'adapte aux tailles d'ecran (mobile/tablette/desktop).
Dans ce projet: classes CSS + media queries + barre sticky mobile.

## Plateau (layout ASCII)

Representation textuelle d'une forme de niveau:

- `#` = tuile
- `.` = vide

Les layouts sont dans `frontend/src/data/boardLayouts.js`.

## Tuile libre

Dans la logique du jeu, une tuile est jouable si:

1. aucune tuile au-dessus
2. au moins un cote lateral libre

## Deadlock (blocage)

Etat ou aucune paire libre n'est disponible.
Ici, un auto-melange peut etre declenche pour debloquer.

## Shuffle / Remelange

Repartition des valeurs de tuiles restantes pour recreer des paires possibles.

## Intuition

Aide de jeu qui surligne une paire libre.
Consomme une ressource.

## Undo / Reprendre

Restaure le coup precedent via un snapshot de l'etat de partie.
Consomme une ressource.

## Quiz reward cycle

Cycle de recompenses donnees apres une bonne reponse quiz
(joker, melange, intuition, reprise) selon le niveau.

## SQL parameterized query

Requete SQL avec placeholders (`$1`, `$2`, etc.) pour eviter l'injection SQL.

## PostgreSQL Pool

Gestionnaire de connexions reutilisees vers la base pour de meilleures performances.

## MVC (adaptation pratique ici)

Architecture simplifiee:

- Routes (entree HTTP)
- Controllers (logique metier)
- Models (acces DB)

## OWASP (bonne pratique)

Ensemble de recommandations securite web.
Le projet applique plusieurs principes: hash password, JWT, rate limit, headers securite.
