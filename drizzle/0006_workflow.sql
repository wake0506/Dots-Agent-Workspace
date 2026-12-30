-- Additive, owner-private workflow evidence. Never move or overwrite pre-existing tasks,
-- events, reports, review receipts, role work, or health records. Legacy workers ignore it.
CREATE TABLE IF NOT EXISTS workflow_rounds (
 owner_id TEXT NOT NULL, source_room_key TEXT NOT NULL, id TEXT NOT NULL,
 task_id TEXT NOT NULL, title TEXT NOT NULL, summary TEXT NOT NULL, owner_role_key TEXT,
 state TEXT NOT NULL CHECK(state IN ('active','qa','delivered','closed','cancelled')),
 opened_at TEXT NOT NULL, observed_at TEXT NOT NULL, closed_at TEXT,
 source_ref TEXT NOT NULL, revision_hash TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key,id),
 CHECK((state IN ('closed','cancelled') AND closed_at IS NOT NULL) OR (state NOT IN ('closed','cancelled') AND closed_at IS NULL))
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS workflow_round_task ON workflow_rounds(owner_id,source_room_key,task_id,opened_at DESC,id DESC);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS workflow_round_events (
 owner_id TEXT NOT NULL, source_room_key TEXT NOT NULL, round_id TEXT NOT NULL,
 revision_hash TEXT NOT NULL, state TEXT NOT NULL, observed_at TEXT NOT NULL, source_ref TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key,round_id,revision_hash),
 FOREIGN KEY(owner_id,source_room_key,round_id) REFERENCES workflow_rounds(owner_id,source_room_key,id)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS workflow_packages (
 owner_id TEXT NOT NULL, source_room_key TEXT NOT NULL, work_id TEXT NOT NULL,
 round_id TEXT NOT NULL, qa_required INTEGER NOT NULL CHECK(qa_required IN (0,1)),
 rework_of_work_id TEXT, linked_at TEXT NOT NULL, source_ref TEXT NOT NULL, link_hash TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key,work_id),
 FOREIGN KEY(owner_id,source_room_key,round_id) REFERENCES workflow_rounds(owner_id,source_room_key,id),
 FOREIGN KEY(owner_id,source_room_key,work_id) REFERENCES role_work(owner_id,source_room_key,id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS workflow_packages_round ON workflow_packages(owner_id,source_room_key,round_id,linked_at,work_id);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS workflow_dependencies (
 owner_id TEXT NOT NULL, source_room_key TEXT NOT NULL, work_id TEXT NOT NULL,
 depends_on_work_id TEXT, summary TEXT NOT NULL, state TEXT NOT NULL CHECK(state IN ('waiting','resolved')),
 observed_at TEXT NOT NULL, source_ref TEXT NOT NULL, evidence_hash TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key,work_id),
 FOREIGN KEY(owner_id,source_room_key,work_id) REFERENCES workflow_packages(owner_id,source_room_key,work_id)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS workflow_qa (
 owner_id TEXT NOT NULL, source_room_key TEXT NOT NULL, id TEXT NOT NULL, work_id TEXT NOT NULL,
 reviewer_work_id TEXT NOT NULL, evidence_event_id TEXT NOT NULL,
 result TEXT NOT NULL CHECK(result IN ('pass','return')), summary TEXT NOT NULL,
 observed_at TEXT NOT NULL, source_ref TEXT NOT NULL, evidence_hash TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key,id),
 UNIQUE(owner_id,source_room_key,work_id,evidence_event_id),
 FOREIGN KEY(owner_id,source_room_key,work_id) REFERENCES workflow_packages(owner_id,source_room_key,work_id),
 FOREIGN KEY(owner_id,source_room_key,reviewer_work_id) REFERENCES role_work(owner_id,source_room_key,id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS workflow_qa_package ON workflow_qa(owner_id,source_room_key,work_id,observed_at,id);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS workflow_artifacts (
 owner_id TEXT NOT NULL, source_room_key TEXT NOT NULL, id TEXT NOT NULL, round_id TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('candidate','evidence','final')),
 source_type TEXT NOT NULL CHECK(source_type IN ('event','report')), source_id TEXT NOT NULL,
 observed_at TEXT NOT NULL, source_ref TEXT NOT NULL, evidence_hash TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key,id),
 UNIQUE(owner_id,source_room_key,round_id,kind,source_type,source_id),
 FOREIGN KEY(owner_id,source_room_key,round_id) REFERENCES workflow_rounds(owner_id,source_room_key,id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS workflow_artifact_round ON workflow_artifacts(owner_id,source_room_key,round_id,observed_at DESC);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS workflow_review_execution (
 owner_id TEXT NOT NULL, source_room_key TEXT NOT NULL, review_id TEXT NOT NULL, receipt_id TEXT NOT NULL,
 evidence_event_id TEXT NOT NULL, state TEXT NOT NULL CHECK(state IN ('running','succeeded','error')),
 summary TEXT NOT NULL, observed_at TEXT NOT NULL, source_ref TEXT NOT NULL, evidence_hash TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key,review_id,evidence_event_id),
 FOREIGN KEY(review_id) REFERENCES review_requests(id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS workflow_review_latest ON workflow_review_execution(owner_id,source_room_key,review_id,observed_at DESC);
