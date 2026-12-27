CREATE TABLE IF NOT EXISTS wall_tiles (
  week TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK (slot BETWEEN 0 AND 23),
  owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  drawing TEXT NOT NULL,
  PRIMARY KEY (week, slot),
  UNIQUE (week, owner_id)
);
CREATE INDEX IF NOT EXISTS idx_wall_tiles_owner ON wall_tiles(owner_id, week DESC);
