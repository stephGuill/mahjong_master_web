CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Catalogue des roles applicatifs.
CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  code VARCHAR(24) NOT NULL UNIQUE,
  label VARCHAR(80) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Compte principal utilisateur. L'email est unique et verifiable.
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'player',
  best_score INT NOT NULL DEFAULT 0,
  email_verified_at TIMESTAMP,
  last_login_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Jointure N-N entre utilisateurs et roles.
CREATE TABLE IF NOT EXISTS user_roles (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id INT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  granted_at TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, role_id)
);

-- Banque de questions quiz backend.
CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY,
  level INT NOT NULL CHECK (level >= 1),
  question TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option CHAR(1) NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
  explanation TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Historique des parties jouees par utilisateur.
CREATE TABLE IF NOT EXISTS games (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  mode VARCHAR(20) NOT NULL DEFAULT 'online',
  level_reached INT NOT NULL DEFAULT 1,
  score INT NOT NULL DEFAULT 0,
  duration_seconds INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Etat de progression consolide par utilisateur.
CREATE TABLE IF NOT EXISTS user_progress (
  user_id INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  current_level INT NOT NULL DEFAULT 1,
  max_level INT NOT NULL DEFAULT 1,
  total_score BIGINT NOT NULL DEFAULT 0,
  total_games INT NOT NULL DEFAULT 0,
  total_duration_seconds BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Catalogue des cadeaux/ressources de jeu.
CREATE TABLE IF NOT EXISTS reward_catalog (
  id SERIAL PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  label VARCHAR(80) NOT NULL,
  description TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Solde courant des cadeaux par utilisateur (jointure user <-> reward).
CREATE TABLE IF NOT EXISTS user_reward_balances (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reward_id INT NOT NULL REFERENCES reward_catalog(id) ON DELETE CASCADE,
  quantity INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, reward_id)
);

-- Journal des mouvements de cadeaux (audit fonctionnel).
CREATE TABLE IF NOT EXISTS user_reward_events (
  id BIGSERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reward_id INT NOT NULL REFERENCES reward_catalog(id) ON DELETE CASCADE,
  delta_quantity INT NOT NULL,
  reason VARCHAR(50) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Tokens one-shot de verification email, stockes sous forme hashee.
CREATE TABLE IF NOT EXISTS email_verification_tokens (
  id BIGSERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Invitations de test envoyees a des amis via email (tokens signes + expiration).
CREATE TABLE IF NOT EXISTS friend_invites (
  id BIGSERIAL PRIMARY KEY,
  sender_user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_email VARCHAR(120) NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  invite_message VARCHAR(240),
  expires_at TIMESTAMP NOT NULL,
  accepted_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_games_score ON games(score DESC);
CREATE INDEX IF NOT EXISTS idx_games_user_created ON games(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_questions_level ON questions(level);
CREATE INDEX IF NOT EXISTS idx_progress_level ON user_progress(max_level DESC);
CREATE INDEX IF NOT EXISTS idx_reward_events_user_date ON user_reward_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_verif_lookup ON email_verification_tokens(user_id, expires_at);
CREATE INDEX IF NOT EXISTS idx_friend_invites_sender_created ON friend_invites(sender_user_id, created_at DESC);
