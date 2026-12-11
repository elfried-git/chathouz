CREATE TABLE IF NOT EXISTS ai_usage (
  user_id TEXT PRIMARY KEY,
  window_start_ms INTEGER NOT NULL,
  count INTEGER NOT NULL
);
