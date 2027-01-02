-- Additive ONLY, after the already applied 0000_progress and 0001_reports migrations.
CREATE TABLE IF NOT EXISTS review_requests (
 sequence INTEGER PRIMARY KEY AUTOINCREMENT,
 id TEXT NOT NULL UNIQUE,
 owner_id TEXT NOT NULL,
 source_room_key TEXT NOT NULL,
 source_kind TEXT NOT NULL CHECK(source_kind='explicit_user_review_request'),
 source_channel TEXT NOT NULL CHECK(source_channel='chatgpt'),
 source_message_id TEXT NOT NULL,
 source_request_id TEXT NOT NULL,
 task_id TEXT NOT NULL,
 title TEXT NOT NULL,
 decision TEXT NOT NULL,
 scope TEXT NOT NULL,
 requested_at TEXT NOT NULL,
 expires_at TEXT,
 verified_at TEXT NOT NULL,
 stored_at TEXT NOT NULL,
 requires_native_approval INTEGER NOT NULL CHECK(requires_native_approval IN (0,1)),
 request_hash TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','cancelled')),
 decided_at TEXT,
 decision_verified_at TEXT,
 decision_source TEXT CHECK(decision_source IN ('site_owner','verified_chat_decision','verified_native_resolution','explicit_withdrawal')),
 decision_source_id TEXT,
 receipt_id TEXT UNIQUE,
 CHECK(expires_at IS NULL OR expires_at>requested_at),
 CHECK((status='pending' AND decided_at IS NULL AND receipt_id IS NULL) OR (status!='pending' AND decided_at IS NOT NULL AND receipt_id IS NOT NULL)),
 UNIQUE(owner_id,source_room_key,source_request_id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS review_scope_status_time ON review_requests(owner_id,source_room_key,status,requested_at DESC,sequence DESC);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS review_scope_task_time ON review_requests(owner_id,source_room_key,task_id,requested_at DESC,sequence DESC);
