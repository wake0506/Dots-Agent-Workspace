-- Separate local evidence. No changes to imported ChatGPT report/review tables.
CREATE TABLE IF NOT EXISTS local_request_reports (
  sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_id TEXT NOT NULL,
  room_key TEXT NOT NULL,
  id TEXT NOT NULL,
  request_id TEXT NOT NULL,
  task_id TEXT NOT NULL,
  work_id TEXT NOT NULL,
  role_key TEXT NOT NULL,
  evidence_receipt_id TEXT NOT NULL,
  evidence_hash TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  binding_epoch TEXT NOT NULL CHECK (length(binding_epoch)=36),
  claim_id TEXT NOT NULL,
  claimant_sha256 TEXT NOT NULL,
  source_kind TEXT NOT NULL CHECK (source_kind = 'local_agent_receipt'),
  lineage_id TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK (revision > 0),
  previous_review_id TEXT,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  body TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  stored_at TEXT NOT NULL,
  CHECK ((revision = 1) = (previous_review_id IS NULL)),
  UNIQUE (owner_id,room_key,id),
  UNIQUE (owner_id,room_key,request_id,evidence_receipt_id),
  UNIQUE (owner_id,room_key,lineage_id,revision),
  UNIQUE (owner_id,room_key,previous_review_id),
  FOREIGN KEY (owner_id,room_key,request_id,work_id)
    REFERENCES local_agent_request_works(owner_id,room_key,request_id,work_id),
  FOREIGN KEY (owner_id,room_key,request_id,evidence_receipt_id)
    REFERENCES local_agent_request_receipts(owner_id,room_key,request_id,receipt_id),
  FOREIGN KEY (owner_id,room_key,previous_review_id)
    REFERENCES local_request_reviews(owner_id,room_key,id)
);
CREATE INDEX IF NOT EXISTS local_request_reports_feed
  ON local_request_reports(owner_id,room_key,sequence);
CREATE INDEX IF NOT EXISTS local_request_reports_work
  ON local_request_reports(owner_id,room_key,request_id,work_id,revision);

CREATE TABLE IF NOT EXISTS local_request_reviews (
  sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_id TEXT NOT NULL,
  room_key TEXT NOT NULL,
  id TEXT NOT NULL,
  report_id TEXT NOT NULL,
  source_kind TEXT NOT NULL CHECK (source_kind = 'local_agent_review'),
  title TEXT NOT NULL,
  decision TEXT NOT NULL,
  scope TEXT NOT NULL,
  requested_at TEXT NOT NULL,
  expires_at TEXT,
  request_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  decided_at TEXT,
  receipt_id TEXT,
  feedback TEXT,
  CHECK ((status='pending' AND decided_at IS NULL AND receipt_id IS NULL AND feedback IS NULL)
      OR (status<>'pending' AND decided_at IS NOT NULL AND receipt_id IS NOT NULL)),
  UNIQUE (owner_id,room_key,id),
  UNIQUE (owner_id,room_key,report_id),
  UNIQUE (owner_id,room_key,receipt_id),
  FOREIGN KEY (owner_id,room_key,report_id)
    REFERENCES local_request_reports(owner_id,room_key,id)
);
CREATE INDEX IF NOT EXISTS local_request_reviews_feed
  ON local_request_reviews(owner_id,room_key,sequence);
