CREATE TABLE IF NOT EXISTS guestbook_entries (
  id TEXT PRIMARY KEY,
  nickname TEXT NOT NULL,
  site TEXT,
  mood TEXT NOT NULL,
  content TEXT NOT NULL,
  reply TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  ip_hash TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_guestbook_status_created
  ON guestbook_entries (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_guestbook_ip_created
  ON guestbook_entries (ip_hash, created_at DESC);
