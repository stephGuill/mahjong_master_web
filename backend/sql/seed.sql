-- EXPLICATION FICHIER
-- Chemin: backend/sql/seed.sql
-- Role: Definit la structure ou les donnees SQL necessaires a l'application.
-- Note: Les sections SQL sont annotees pour clarifier leur objectif.


CREATE DATABASE IF NOT EXISTS mahjong_master_web
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mahjong_master_web;

INSERT IGNORE INTO roles (code, label)
VALUES
  ('player', 'Joueur'),
  ('admin', 'Administrateur');

INSERT IGNORE INTO reward_catalog (code, label, description)
VALUES
  ('joker', 'Joker', 'Retire automatiquement une paire libre'),
  ('shuffle', 'Melange', 'Remelange les tuiles restantes'),
  ('intuition', 'Intuition', 'Surligne une paire jouable'),
  ('undo', 'Reprise', 'Restaure le coup precedent');

INSERT IGNORE INTO users (username, email, password_hash, role, best_score, email_verified_at)
VALUES (
  'admin',
  'admin@mahjong-master-web.local',
  '$2a$10$9qFVUivCxqvaKMU80qE2ce.CDNzNpPMz8tGMoXq23.xqr1pQ1R0s2',
  'admin',
  0,
  NOW()
);

INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN roles r ON r.code = 'admin'
WHERE u.email = 'admin@mahjong-master-web.local';

INSERT IGNORE INTO user_progress (user_id, current_level, max_level, total_score, total_games, total_duration_seconds)
SELECT u.id, 1, 1, 0, 0, 0
FROM users u
WHERE u.email = 'admin@mahjong-master-web.local';

INSERT IGNORE INTO user_reward_balances (user_id, reward_id, quantity)
SELECT u.id, rc.id,
  CASE rc.code
    WHEN 'joker' THEN 1
    WHEN 'shuffle' THEN 2
    WHEN 'intuition' THEN 1
    WHEN 'undo' THEN 1
    ELSE 0
  END
FROM users u
CROSS JOIN reward_catalog rc
WHERE u.email = 'admin@mahjong-master-web.local';

INSERT INTO questions (level, question, option_a, option_b, option_c, option_d, correct_option, explanation)
VALUES
  (
    1,
    'Que signifie CSS ?',
    'Computer Style Sheets',
    'Cascading Style Sheets',
    'Creative Style Syntax',
    'Colorful Style System',
    'B',
    'CSS signifie Cascading Style Sheets.'
  ),
  (
    1,
    'Quel langage tourne dans le navigateur ?',
    'Python',
    'Rust',
    'JavaScript',
    'Go',
    'C',
    'JavaScript est le langage execute nativement dans le navigateur.'
  ),
  (
    2,
    'Quel code HTTP signifie non autorise ?',
    '200',
    '401',
    '500',
    '301',
    'B',
    '401 signale une authentification manquante ou invalide.'
  ),
  (
    2,
    'Dans Express, que fait middleware next() ?',
    'Stoppe la requete',
    'Passe au middleware suivant',
    'Redemarre le serveur',
    'Supprime le token JWT',
    'B',
    'next() transfere le controle au middleware suivant.'
  ),
  (
    3,
    'Quelle relation SQL gere N-N ?',
    'Table unique',
    'Vue seule',
    'Table de jointure',
    'Trigger',
    'C',
    'Une relation many-to-many utilise une table de jointure.'
  );
