<!-- EXPLICATION FICHIER: dossier-jury-impression/assets/captures/README.md - Document de reference pour le projet. -->
# Captures d'ecran - statut reel

Ce dossier contient les captures produites pour le dossier jury PDF.

## Captures produites

| Fichier                             | Statut | Source                                                    |
| ----------------------------------- | ------ | --------------------------------------------------------- |
| capture-01-accueil.png              | OK     | Frontend route `/`                                        |
| capture-02-auth.png                 | OK     | Frontend route `/auth`                                    |
| capture-03-plateau-niveau1.png      | OK     | Frontend route `/play`                                    |
| capture-04-tuile-quiz.png           | OK     | Frontend route `/play` (deuxieme prise)                   |
| capture-05-leaderboard.png          | OK     | Frontend route `/leaderboard`                             |
| capture-06-profil.png               | OK     | Frontend route `/profile`                                 |
| capture-07-legal-rgpd.png           | OK     | Frontend route `/legal`                                   |
| capture-08-crud-questions-admin.png | OK     | API route `/api/questions` (vue JSON endpoint CRUD)       |
| capture-09-health-api-postman.png   | OK     | API route `/api/health` (vue JSON healthcheck)            |
| capture-10-render-dashboard.png     | OK     | Preuve locale de config `render.yaml` (capture technique) |
| capture-11-alwaysdata-db.png        | OK     | Preuve locale schema SQL (capture technique)              |
| capture-12-docker-compose-up.png    | OK     | Preuve sortie reelle `docker compose ps`                  |

## Notes

- Les captures 01 a 09 proviennent d'ecrans applicatifs reels (frontend/API local).
- Les captures 10 a 12 sont des preuves techniques locales realistes quand l'acces dashboard externe (Render/AlwaysData) n'est pas disponible dans cette session.
- Taille cible respectee: 1600x900.
