-- Create tables according to the specification

CREATE TABLE app_user (
  id UUID PRIMARY KEY,
  handle TEXT UNIQUE NOT NULL CHECK (char_length(handle) BETWEEN 3 AND 16),
  country_code CHAR(2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE profile (
  user_id UUID PRIMARY KEY REFERENCES app_user(id) ON DELETE CASCADE,
  avatar_url TEXT,
  bio TEXT,
  language_code TEXT NOT NULL DEFAULT 'en'
);

CREATE TABLE chip_wallet (
  user_id UUID PRIMARY KEY REFERENCES app_user(id) ON DELETE CASCADE,
  balance INTEGER NOT NULL CHECK (balance >= 0) DEFAULT 1000,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE match (
  id UUID PRIMARY KEY,
  region TEXT NOT NULL,
  ruleset_version TEXT NOT NULL DEFAULT '1.0',
  max_players SMALLINT NOT NULL CHECK (max_players BETWEEN 4 AND 8),
  round_limit SMALLINT NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ
);

CREATE TABLE seat (
  match_id UUID REFERENCES match(id) ON DELETE CASCADE,
  seat_index SMALLINT NOT NULL,
  user_id UUID REFERENCES app_user(id),
  PRIMARY KEY (match_id, seat_index)
);

CREATE TABLE round (
  id UUID PRIMARY KEY,
  match_id UUID REFERENCES match(id) ON DELETE CASCADE,
  round_num SMALLINT NOT NULL,
  dealer_seat SMALLINT NOT NULL,
  commit_hash TEXT NOT NULL,
  reveal_card TEXT CHECK (reveal_card IN ('SHING','BLANK')),
  reveal_nonce TEXT,
  pot INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL CHECK (state IN ('ANTE','BETTING','CALL_WINDOW','SHOWDOWN','ROTATE','END')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ
);

CREATE TABLE action_log (
  id BIGSERIAL PRIMARY KEY,
  round_id UUID REFERENCES round(id) ON DELETE CASCADE,
  user_id UUID REFERENCES app_user(id),
  action TEXT NOT NULL CHECK (action IN ('ANTE','BET','PASS','CALL','DECLARE_SHING','DECLARE_NOT_SHING','TIMEOUT')),
  amount INTEGER NOT NULL DEFAULT 0,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_match_region ON match(region);
CREATE INDEX idx_match_created_at ON match(created_at);
CREATE INDEX idx_round_match_id ON round(match_id);
CREATE INDEX idx_action_log_round_id ON action_log(round_id);
CREATE INDEX idx_action_log_user_id ON action_log(user_id);
CREATE INDEX idx_seat_match_id ON seat(match_id);
CREATE INDEX idx_seat_user_id ON seat(user_id);