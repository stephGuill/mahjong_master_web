-- EXPLICATION FICHIER
-- Chemin: backend/sql/schema.sql
-- Role: Definit la structure ou les donnees SQL necessaires a l'application.
-- Note: Les sections SQL sont annotees pour clarifier leur objectif.

-- Schema MySQL 8+ (compatible phpMyAdmin / MariaDB 10.5+)

CREATE DATABASE IF NOT EXISTS mahjong_master_web
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mahjong_master_web;

CREATE TABLE IF NOT EXISTS roles (
  id INT NOT NULL AUTO_INCREMENT,
  code VARCHAR(24) NOT NULL,
  label VARCHAR(80) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_roles_code (code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT,
  username VARCHAR(80) NOT NULL,
  email VARCHAR(120) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'player',
  best_score INT NOT NULL DEFAULT 0,
  email_verified_at DATETIME NULL,
  last_login_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_roles (
  user_id INT NOT NULL,
  role_id INT NOT NULL,
  granted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, role_id),
  CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS questions (
  id INT NOT NULL AUTO_INCREMENT,
  level INT NOT NULL,
  question TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option CHAR(1) NOT NULL,
  explanation TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT chk_questions_level CHECK (level >= 1),
  CONSTRAINT chk_questions_correct_option CHECK (correct_option IN ('A', 'B', 'C', 'D'))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS games (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT NULL,
  mode VARCHAR(20) NOT NULL DEFAULT 'online',
  level_reached INT NOT NULL DEFAULT 1,
  score INT NOT NULL DEFAULT 0,
  duration_seconds INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_games_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS worldcup_registrations (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_id INT NULL,
  country_code VARCHAR(3) NOT NULL,
  country_name VARCHAR(80) NULL,
  source VARCHAR(20) NOT NULL DEFAULT 'web',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_worldcup_registrations_user_id (user_id),
  KEY idx_worldcup_reg_country (country_code, updated_at),
  CONSTRAINT fk_worldcup_registrations_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_progress (
  user_id INT NOT NULL,
  current_level INT NOT NULL DEFAULT 1,
  max_level INT NOT NULL DEFAULT 1,
  total_score BIGINT NOT NULL DEFAULT 0,
  total_games INT NOT NULL DEFAULT 0,
  total_duration_seconds BIGINT NOT NULL DEFAULT 0,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  CONSTRAINT fk_user_progress_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reward_catalog (
  id INT NOT NULL AUTO_INCREMENT,
  code VARCHAR(32) NOT NULL,
  label VARCHAR(80) NOT NULL,
  description TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_reward_catalog_code (code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_reward_balances (
  user_id INT NOT NULL,
  reward_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, reward_id),
  CONSTRAINT fk_user_reward_balances_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_reward_balances_reward FOREIGN KEY (reward_id) REFERENCES reward_catalog(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_reward_events (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  reward_id INT NOT NULL,
  delta_quantity INT NOT NULL,
  reason VARCHAR(50) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_user_reward_events_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_reward_events_reward FOREIGN KEY (reward_id) REFERENCES reward_catalog(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS email_verification_tokens (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  token_hash VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_email_verification_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS friend_invites (
  id BIGINT NOT NULL AUTO_INCREMENT,
  sender_user_id INT NOT NULL,
  recipient_email VARCHAR(120) NOT NULL,
  token_hash VARCHAR(255) NOT NULL,
  invite_message VARCHAR(240) NULL,
  event_code VARCHAR(40) NULL,
  event_country_code VARCHAR(3) NULL,
  expires_at DATETIME NOT NULL,
  accepted_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_friend_invites_token_hash (token_hash),
  CONSTRAINT fk_friend_invites_sender_user FOREIGN KEY (sender_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_games_score ON games(score);
CREATE INDEX idx_games_user_created ON games(user_id, created_at);
CREATE INDEX idx_questions_level ON questions(level);
CREATE INDEX idx_progress_level ON user_progress(max_level);
CREATE INDEX idx_reward_events_user_date ON user_reward_events(user_id, created_at);
CREATE INDEX idx_email_verif_lookup ON email_verification_tokens(user_id, expires_at);
CREATE INDEX idx_friend_invites_sender_created ON friend_invites(sender_user_id, created_at);
