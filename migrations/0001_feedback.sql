-- One row per "Was this helpful?" rating (event = feedback) and per optional comment after it (feedback_comment).
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  event TEXT NOT NULL CHECK (event IN ('feedback', 'feedback_comment')),
  helpful TEXT NOT NULL CHECK (helpful IN ('yes', 'no')),
  path TEXT NOT NULL,
  comment TEXT,
  country TEXT
);
-- The report reads by page and by time.
CREATE INDEX IF NOT EXISTS feedback_path_created ON feedback (path, created_at);
