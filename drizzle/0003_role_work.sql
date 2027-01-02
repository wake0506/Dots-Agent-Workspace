-- Owner-scoped additive role work ledger. Intentionally does not modify legacy tasks,
-- events, reports, review requests, or Site access policy.
CREATE TABLE IF NOT EXISTS role_task_assignments (
 owner_id TEXT NOT NULL,
 source_room_key TEXT NOT NULL,
 task_id TEXT NOT NULL,
 role_key TEXT NOT NULL CHECK(role_key IN ('jarvis','banner','peter','hawkeye','widow','reed','captain')),
 dynamic_role TEXT NOT NULL,
 assigned_at TEXT NOT NULL,
 source_ref TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key,task_id)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS role_work (
 owner_id TEXT NOT NULL,
 source_room_key TEXT NOT NULL,
 id TEXT NOT NULL,
 task_id TEXT,
 role_key TEXT NOT NULL CHECK(role_key IN ('jarvis','banner','peter','hawkeye','widow','reed','captain')),
 dynamic_role TEXT NOT NULL,
 summary TEXT NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('working','waiting','error','complete','cancelled')),
 started_at TEXT NOT NULL,
 observed_at TEXT NOT NULL,
 valid_until TEXT,
 closed_at TEXT,
 source_ref TEXT NOT NULL,
 evidence_hash TEXT NOT NULL,
 CHECK ((state IN ('complete','cancelled') AND closed_at IS NOT NULL) OR (state NOT IN ('complete','cancelled') AND closed_at IS NULL)),
 PRIMARY KEY(owner_id,source_room_key,id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS role_work_scope_time ON role_work(owner_id,source_room_key,role_key,observed_at DESC,id DESC);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS role_work_updates (
 owner_id TEXT NOT NULL,
 source_room_key TEXT NOT NULL,
 work_id TEXT NOT NULL,
 evidence_hash TEXT NOT NULL,
 observed_at TEXT NOT NULL,
 state TEXT NOT NULL,
 source_ref TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key,work_id,evidence_hash)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS role_roster_checkpoint (
 owner_id TEXT NOT NULL,
 source_room_key TEXT NOT NULL,
 observed_at TEXT NOT NULL,
 source_ref TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS role_health_records (
 owner_id TEXT NOT NULL,
 source_room_key TEXT NOT NULL,
 id TEXT NOT NULL,
 source_message_id TEXT NOT NULL,
 entry_key TEXT NOT NULL,
 record_kind TEXT NOT NULL CHECK(record_kind IN ('diet','training','health','mixed')),
 title TEXT NOT NULL,
 summary TEXT NOT NULL,
 recorded_at TEXT NOT NULL,
 occurred_on TEXT,
 verified_at TEXT NOT NULL,
 nutrition_estimate_json TEXT,
 content_hash TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key,id),
 UNIQUE(owner_id,source_room_key,source_message_id,entry_key)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS role_health_scope_time ON role_health_records(owner_id,source_room_key,recorded_at DESC,id DESC);
