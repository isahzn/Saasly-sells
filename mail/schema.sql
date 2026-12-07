CREATE TABLE IF NOT EXISTS messages (
  id          TEXT PRIMARY KEY,
  direction   TEXT NOT NULL CHECK (direction IN ('in', 'out')),
  from_addr   TEXT NOT NULL,
  from_name   TEXT,
  to_addr     TEXT NOT NULL,
  subject     TEXT NOT NULL DEFAULT '',
  text_body   TEXT,
  html_body   TEXT,
  attachments TEXT,
  message_id  TEXT UNIQUE,
  created_at  INTEGER NOT NULL,
  read        INTEGER NOT NULL DEFAULT 0,
  raw_size    INTEGER NOT NULL DEFAULT 0,
  truncated   INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_messages_box_date
  ON messages (direction, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_unread
  ON messages (direction, read);
