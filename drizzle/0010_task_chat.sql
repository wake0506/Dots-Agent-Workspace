-- Additive owner-private projection of explicitly displayable task messages.
-- No old events, work, project or report rows are imported or changed.
CREATE TABLE IF NOT EXISTS task_chat_messages (
 owner_id TEXT NOT NULL,
 source_room_key TEXT NOT NULL,
 event_id TEXT NOT NULL,
 role_key TEXT NOT NULL CHECK(role_key IN ('jarvis','captain','peter','banner','hawkeye','widow','reed')),
 task_id TEXT NOT NULL,
 work_id TEXT,
 direction TEXT NOT NULL CHECK(direction IN ('dispatch','report','coordination')),
 observed_at TEXT NOT NULL,
 body_text TEXT NOT NULL CHECK(length(CAST(body_text AS BLOB)) BETWEEN 1 AND 262144),
 body_sha256 TEXT NOT NULL CHECK(length(body_sha256)=64 AND body_sha256 NOT GLOB '*[^0-9a-f]*'),
 visibility TEXT NOT NULL DEFAULT 'owner_task_chat' CHECK(visibility='owner_task_chat'),
 PRIMARY KEY(owner_id,source_room_key,event_id),
 FOREIGN KEY(owner_id,source_room_key,event_id) REFERENCES task_sync_outbox(owner_id,source_room_key,event_id),
 CHECK((direction='coordination' AND role_key='jarvis') OR (direction IN ('dispatch','report') AND role_key<>'jarvis' AND work_id IS NOT NULL))
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS task_chat_contact_order ON task_chat_messages(owner_id,source_room_key,role_key,observed_at DESC,event_id DESC);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS task_chat_task_order ON task_chat_messages(owner_id,source_room_key,task_id,observed_at DESC,event_id DESC);
