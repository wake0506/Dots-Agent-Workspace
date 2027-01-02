-- Additive owner-scoped execution observations attached to an accepted version
-- of existing work evidence. Existing tasks, role history, health, reviews and
-- permissions are never migrated or rewritten. Older workers safely ignore it.
CREATE TABLE IF NOT EXISTS role_execution_config (
 owner_id TEXT NOT NULL,
 source_room_key TEXT NOT NULL,
 work_id TEXT NOT NULL,
 evidence_hash TEXT NOT NULL,
 model_name TEXT,
 model_selection TEXT NOT NULL CHECK(model_selection IN ('explicit','inherited','unknown')),
 reasoning_effort TEXT CHECK(reasoning_effort IN ('none','minimal','low','medium','high','xhigh','max')),
 observed_at TEXT NOT NULL,
 PRIMARY KEY(owner_id,source_room_key,work_id,evidence_hash),
 FOREIGN KEY(owner_id,source_room_key,work_id,evidence_hash)
  REFERENCES role_work_updates(owner_id,source_room_key,work_id,evidence_hash)
);
