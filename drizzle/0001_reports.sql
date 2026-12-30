-- Additive and idempotent. Do not drop, rewrite or backfill tasks/events/metadata.
CREATE TABLE IF NOT EXISTS report_sources (
 owner_id TEXT NOT NULL,
 source_room_key TEXT NOT NULL,
 source_channel TEXT NOT NULL CHECK (source_channel='chatgpt'),
 source_message_id TEXT NOT NULL,
 source_mode TEXT NOT NULL CHECK (source_mode IN ('whole','sectioned')),
 delivered_at TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key,source_channel,source_message_id)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS reports (
 sequence INTEGER PRIMARY KEY AUTOINCREMENT,
 id TEXT NOT NULL UNIQUE,
 owner_id TEXT NOT NULL,
 source_room_key TEXT NOT NULL,
 source_kind TEXT NOT NULL CHECK(source_kind='delivered_user_message'),
 source_channel TEXT NOT NULL CHECK(source_channel='chatgpt'),
 source_message_id TEXT NOT NULL,
 section_key TEXT NOT NULL,
 task_id TEXT,
 role_key TEXT NOT NULL CHECK(role_key IN ('jarvis','banner','peter','hawkeye','widow','reed','captain')),
 assignment_state TEXT NOT NULL CHECK(assignment_state IN ('assigned','unassigned')),
 title TEXT NOT NULL,
 summary TEXT NOT NULL,
 body TEXT NOT NULL,
 delivered_at TEXT NOT NULL,
 verified_at TEXT NOT NULL,
 stored_at TEXT NOT NULL,
 content_hash TEXT NOT NULL,
 attachments_json TEXT NOT NULL,
 viewed_at TEXT,
 CHECK(assignment_state='assigned' OR role_key='jarvis'),
 UNIQUE(owner_id,source_room_key,source_channel,source_message_id,section_key),
 FOREIGN KEY(owner_id,source_room_key,source_channel,source_message_id)
 REFERENCES report_sources(owner_id,source_room_key,source_channel,source_message_id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS reports_scope_time ON reports(owner_id, source_room_key, delivered_at DESC, sequence DESC);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS reports_scope_role_time ON reports(owner_id, source_room_key, role_key, delivered_at DESC, sequence DESC);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS reports_scope_task_time ON reports(owner_id, source_room_key, task_id, delivered_at DESC, sequence DESC);
