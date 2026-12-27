ALTER TABLE service_offers ADD COLUMN moderation_hidden INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS moderation_reports (
 id TEXT PRIMARY KEY,
 reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('project','wall','offer')),
 target TEXT NOT NULL,
 revision TEXT NOT NULL,
 reason TEXT NOT NULL CHECK(reason IN ('unsafe','personal','spam','other')),
 created_at TEXT NOT NULL,
 outcome TEXT NOT NULL DEFAULT 'open' CHECK(outcome IN ('open','dismissed','hidden','changed')),
 UNIQUE(reporter_id,kind,target,revision)
);
CREATE INDEX IF NOT EXISTS idx_moderation_queue ON moderation_reports(outcome,created_at);
