CREATE TABLE IF NOT EXISTS task_sync_outbox (
 owner_id TEXT NOT NULL,
 source_room_key TEXT NOT NULL,
 event_id TEXT NOT NULL,
 payload_hash TEXT NOT NULL,
 payload_json TEXT NOT NULL,
 observed_at TEXT NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('pending','role_applied','applied','conflict')),
 attempts INTEGER NOT NULL DEFAULT 0,
 last_error TEXT,
 updated_at TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key,event_id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS task_sync_outbox_state ON task_sync_outbox(owner_id,source_room_key,state,observed_at,event_id);
