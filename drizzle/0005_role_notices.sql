-- Additive private notifications from actual accepted work/review evidence.
-- Deliberately no backfill: existing work history, reports and review receipts
-- are immutable, and old workers can safely ignore this table.
CREATE TABLE IF NOT EXISTS role_notices (
 owner_id TEXT NOT NULL,
 source_room_key TEXT NOT NULL,
 id TEXT NOT NULL,
 role_key TEXT NOT NULL CHECK(role_key IN ('jarvis','banner','peter','hawkeye','widow','reed','captain')),
 kind TEXT NOT NULL CHECK(kind IN ('completion','approval')),
 work_id TEXT,
 task_id TEXT,
 review_id TEXT,
 title TEXT NOT NULL,
 summary TEXT NOT NULL,
 occurred_at TEXT NOT NULL,
 created_at TEXT NOT NULL,
 evidence_hash TEXT NOT NULL,
 presented_at TEXT,
 read_at TEXT,
 CHECK((kind='completion' AND work_id IS NOT NULL AND review_id IS NULL) OR (kind='approval' AND review_id IS NOT NULL)),
 PRIMARY KEY(owner_id,source_room_key,id),
 FOREIGN KEY(owner_id,source_room_key,work_id) REFERENCES role_work(owner_id,source_room_key,id),
 FOREIGN KEY(review_id) REFERENCES review_requests(id)
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS role_notice_completion_once ON role_notices(owner_id,source_room_key,work_id) WHERE kind='completion';
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS role_notice_approval_once ON role_notices(owner_id,source_room_key,review_id) WHERE kind='approval';
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS role_notices_scope_time ON role_notices(owner_id,source_room_key,occurred_at DESC,id DESC);
