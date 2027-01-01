-- Durable one-use admission, independent of task and account authority.
-- The value is a hash of a random one-operation token, never the token or data.
CREATE TABLE IF NOT EXISTS local_health_grant_uses (
 owner_id TEXT NOT NULL, room_key TEXT NOT NULL, grant_sha256 TEXT NOT NULL,
 used_at TEXT NOT NULL, expires_at TEXT NOT NULL,
 PRIMARY KEY(owner_id,room_key,grant_sha256)
);
