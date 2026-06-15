-- EXPLICATION FICHIER
-- Chemin: backend/sql/schema.postgres.sql
-- Role: Definit la structure ou les donnees SQL necessaires a l'application.
-- Note: Les sections SQL sont annotees pour clarifier leur objectif.

CREATE TABLE IF NOT EXISTS roles (
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR(24) NOT NULL UNIQUE,
  label VARCHAR(80) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'player',
  best_score INT NOT NULL DEFAULT 0,
  email_verified_at TIMESTAMPTZ NULL,
  last_login_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_roles (
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id BIGINT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE IF NOT EXISTS questions (
  id BIGSERIAL PRIMARY KEY,
  level INT NOT NULL CHECK (level >= 1),
  question TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option CHAR(1) NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
  explanation TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS games (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
  mode VARCHAR(20) NOT NULL DEFAULT 'online',
  level_reached INT NOT NULL DEFAULT 1,
  score INT NOT NULL DEFAULT 0,
  duration_seconds INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS worldcup_registrations (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
  country_code VARCHAR(3) NOT NULL,
  country_name VARCHAR(80) NULL,
  source VARCHAR(20) NOT NULL DEFAULT 'web',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id)
);

CREATE TABLE IF NOT EXISTS user_progress (
  user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  current_level INT NOT NULL DEFAULT 1,
  max_level INT NOT NULL DEFAULT 1,
  total_score BIGINT NOT NULL DEFAULT 0,
  total_games INT NOT NULL DEFAULT 0,
  total_duration_seconds BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reward_catalog (
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  label VARCHAR(80) NOT NULL,
  description TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_reward_balances (
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reward_id BIGINT NOT NULL REFERENCES reward_catalog(id) ON DELETE CASCADE,
  quantity INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, reward_id)
);

CREATE TABLE IF NOT EXISTS user_reward_events (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reward_id BIGINT NOT NULL REFERENCES reward_catalog(id) ON DELETE CASCADE,
  delta_quantity INT NOT NULL,
  reason VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS email_verification_tokens (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS friend_invites (
  id BIGSERIAL PRIMARY KEY,
  sender_user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_email VARCHAR(120) NOT NULL,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  invite_message VARCHAR(240) NULL,
  event_code VARCHAR(40) NULL,
  event_country_code VARCHAR(3) NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE friend_invites ADD COLUMN IF NOT EXISTS event_code VARCHAR(40) NULL;
ALTER TABLE friend_invites ADD COLUMN IF NOT EXISTS event_country_code VARCHAR(3) NULL;

CREATE INDEX IF NOT EXISTS idx_games_score ON games(score);
CREATE INDEX IF NOT EXISTS idx_games_user_created ON games(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_worldcup_reg_country ON worldcup_registrations(country_code, updated_at);
CREATE INDEX IF NOT EXISTS idx_questions_level ON questions(level);
CREATE INDEX IF NOT EXISTS idx_progress_level ON user_progress(max_level);
CREATE INDEX IF NOT EXISTS idx_reward_events_user_date ON user_reward_events(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_email_verif_lookup ON email_verification_tokens(user_id, expires_at);
CREATE INDEX IF NOT EXISTS idx_friend_invites_sender_created ON friend_invites(sender_user_id, created_at);

INSERT INTO roles (code, label)
VALUES
  ('admin', 'Administrateur'),
  ('player', 'Joueur')
ON CONFLICT (code) DO NOTHING;

INSERT INTO reward_catalog (code, label, description)
VALUES
  ('joker', 'Joker', 'Supprime une paire instantanement'),
  ('shuffle', 'Melange', 'Remelange les tuiles restantes'),
  ('intuition', 'Intuition', 'Surligne une paire possible'),
  ('undo', 'Reprise', 'Annule le dernier coup')
ON CONFLICT (code) DO NOTHING;
