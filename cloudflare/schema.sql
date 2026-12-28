-- Cloudflare D1 (SQLite) schema for OuchBlocks API (Firebase Auth + D1)
-- Zero mock data. Parameterized queries only.

CREATE TABLE IF NOT EXISTS players (
  player_id   TEXT PRIMARY KEY,
  firebase_uid TEXT UNIQUE,
  email       TEXT,
  name        TEXT NOT NULL DEFAULT '',
  avatar      TEXT,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS game_saves (
  player_id   TEXT NOT NULL,
  game        TEXT NOT NULL,
  value_json  TEXT NOT NULL,
  updated_at  INTEGER NOT NULL,
  PRIMARY KEY (player_id, game)
);

CREATE TABLE IF NOT EXISTS scores (
  game        TEXT NOT NULL,
  scope       TEXT NOT NULL,
  week_id     TEXT NOT NULL DEFAULT '',
  player_id   TEXT NOT NULL,
  name        TEXT NOT NULL DEFAULT 'Player',
  score       INTEGER NOT NULL CHECK (score >= 0 AND score <= 100000),
  updated_at  INTEGER NOT NULL,
  PRIMARY KEY (game, scope, week_id, player_id)
);

CREATE INDEX IF NOT EXISTS idx_scores_board
  ON scores (game, scope, week_id, score DESC, updated_at ASC);

CREATE INDEX IF NOT EXISTS idx_scores_player
  ON scores (player_id);

CREATE TABLE IF NOT EXISTS ratings_votes (
  game        TEXT NOT NULL,
  scope       TEXT NOT NULL,
  field       TEXT NOT NULL,
  player_id   TEXT NOT NULL,
  choice      TEXT NOT NULL,
  updated_at  INTEGER NOT NULL,
  PRIMARY KEY (game, scope, field, player_id)
);

CREATE TABLE IF NOT EXISTS rating_aggregates (
  game        TEXT NOT NULL,
  scope       TEXT NOT NULL,
  field       TEXT NOT NULL,
  choice      TEXT NOT NULL,
  cnt         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (game, scope, field, choice)
);

CREATE TABLE IF NOT EXISTS daily_players (
  uid            TEXT PRIMARY KEY,
  ref            TEXT NOT NULL UNIQUE,
  name           TEXT NOT NULL DEFAULT 'Player',
  invite         TEXT NOT NULL,
  streak         INTEGER NOT NULL DEFAULT 0,
  last_move_date TEXT,
  week_mask      INTEGER NOT NULL DEFAULT 0,
  last_week_date TEXT NOT NULL,
  day            TEXT NOT NULL,
  settled        INTEGER NOT NULL DEFAULT 0,
  stars          INTEGER NOT NULL DEFAULT 0,
  ms             INTEGER NOT NULL DEFAULT 0,
  assisted       INTEGER NOT NULL DEFAULT 0,
  helped         INTEGER NOT NULL DEFAULT 0,
  pal            TEXT,
  updated_at     INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_daily_board
  ON daily_players (day, settled, stars DESC, ms ASC, updated_at ASC);

CREATE INDEX IF NOT EXISTS idx_daily_invite
  ON daily_players (invite);

CREATE TABLE IF NOT EXISTS daily_runs (
  run_id     TEXT PRIMARY KEY,
  uid        TEXT NOT NULL,
  day        TEXT NOT NULL,
  official   INTEGER NOT NULL DEFAULT 1,
  max_stage  INTEGER NOT NULL DEFAULT 0,
  finished   INTEGER NOT NULL DEFAULT 0,
  code       TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_daily_runs_uid
  ON daily_runs (uid, day);

CREATE TABLE IF NOT EXISTS daily_helps (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  day         TEXT NOT NULL,
  target_uid  TEXT NOT NULL,
  target_ref  TEXT NOT NULL,
  target_name TEXT NOT NULL DEFAULT 'Player',
  helper_uid  TEXT NOT NULL,
  helper_ref  TEXT NOT NULL,
  helper_name TEXT NOT NULL DEFAULT 'Player',
  ms          INTEGER NOT NULL,
  created_at  INTEGER NOT NULL,
  UNIQUE (day, helper_uid, target_uid)
);

CREATE INDEX IF NOT EXISTS idx_daily_helps_target
  ON daily_helps (day, target_ref, id DESC);

CREATE INDEX IF NOT EXISTS idx_daily_helps_helper
  ON daily_helps (day, helper_ref, id DESC);

CREATE TABLE IF NOT EXISTS comments (
  id         TEXT PRIMARY KEY,
  page_path  TEXT NOT NULL,
  parent_id  TEXT,
  author     TEXT NOT NULL,
  text       TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_comments_page
  ON comments (page_path, created_at DESC);

CREATE TABLE IF NOT EXISTS page_likes (
  page_path  TEXT PRIMARY KEY,
  likes      INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS page_like_votes (
  page_path  TEXT NOT NULL,
  voter_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (page_path, voter_hash)
);

CREATE TABLE IF NOT EXISTS rate_limits (
  key        TEXT PRIMARY KEY,
  hits       INTEGER NOT NULL,
  reset_at   INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_reset
  ON rate_limits (reset_at);

CREATE TABLE IF NOT EXISTS tickets (
  id                 TEXT PRIMARY KEY,
  player_id          TEXT NOT NULL,
  player_name        TEXT NOT NULL DEFAULT '',
  subject            TEXT NOT NULL DEFAULT '',
  status             TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'answered', 'closed')),
  unread_for_player  INTEGER NOT NULL DEFAULT 0,
  discord_message_id TEXT,
  discord_channel_id TEXT,
  created_at         INTEGER NOT NULL,
  updated_at         INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_tickets_player
  ON tickets (player_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_tickets_status
  ON tickets (status, updated_at DESC);

CREATE TABLE IF NOT EXISTS ticket_messages (
  id         TEXT PRIMARY KEY,
  ticket_id  TEXT NOT NULL,
  sender     TEXT NOT NULL CHECK (sender IN ('me', 'site')),
  author     TEXT NOT NULL DEFAULT '',
  text       TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ticket_messages_ticket
  ON ticket_messages (ticket_id, created_at ASC);

