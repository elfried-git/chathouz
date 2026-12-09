CREATE TABLE meta (
  key TEXT PRIMARY KEY,
  value INTEGER NOT NULL
);
INSERT INTO meta (key, value) VALUES ('message_revision', 0);

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  name TEXT,
  onboarding_complete INTEGER NOT NULL DEFAULT 0,
  password_hash TEXT,
  recovery_key_hash TEXT,
  avatar_key TEXT,
  avatar_version TEXT,
  last_blocked_at TEXT,
  last_blocked_device TEXT,
  pending_alert_at TEXT,
  pending_alert_device TEXT
);

CREATE TABLE sessions (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  device TEXT
);
CREATE INDEX sessions_token ON sessions(token_hash);

CREATE TABLE presence (
  user_id TEXT PRIMARY KEY,
  last_seen_ms INTEGER NOT NULL
);

CREATE TABLE auth_failures (
  key TEXT NOT NULL,
  attempted_ms INTEGER NOT NULL
);
CREATE INDEX auth_failures_key_time ON auth_failures(key, attempted_ms);

CREATE TABLE realtime_tickets (
  jti TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_ms INTEGER NOT NULL,
  used_ms INTEGER
);
CREATE INDEX realtime_tickets_exp ON realtime_tickets(expires_ms);

CREATE TABLE friend_requests (
  id TEXT PRIMARY KEY,
  from_user TEXT NOT NULL,
  to_user TEXT NOT NULL,
  pair_low TEXT NOT NULL,
  pair_high TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TEXT NOT NULL,
  updated_at TEXT
);
CREATE UNIQUE INDEX friend_requests_pair ON friend_requests(pair_low, pair_high);
CREATE INDEX friend_requests_from ON friend_requests(from_user, status);
CREATE INDEX friend_requests_to ON friend_requests(to_user, status);

CREATE TABLE blocks (
  by_user TEXT NOT NULL,
  target TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (by_user, target)
);

CREATE TABLE reports (
  id TEXT PRIMARY KEY,
  from_user TEXT NOT NULL,
  target TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  from_user TEXT NOT NULL,
  to_user TEXT NOT NULL,
  type TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  media_key TEXT,
  duration_ms INTEGER,
  waveform TEXT,
  reactions TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT,
  deleted_at TEXT,
  read_at TEXT,
  revision INTEGER NOT NULL
);
CREATE INDEX messages_from_to_rev ON messages(from_user, to_user, revision);
CREATE INDEX messages_to_from_rev ON messages(to_user, from_user, revision);
CREATE INDEX messages_revision ON messages(revision);
CREATE INDEX messages_unread ON messages(to_user, read_at) WHERE deleted_at IS NULL;

CREATE TABLE typing_state (
  from_user TEXT NOT NULL,
  to_user TEXT NOT NULL,
  updated_ms INTEGER NOT NULL,
  PRIMARY KEY (from_user, to_user)
);
