-- 0013 is authoritative for the live workspace, pairing epoch and actor.
-- A reported catalogue is evidence from that pairing, never a native setter.
CREATE TABLE IF NOT EXISTS local_role_capabilities (
  owner_id TEXT NOT NULL,
  room_key TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  binding_epoch TEXT NOT NULL,
  role_key TEXT NOT NULL,
  source_hash TEXT NOT NULL,
  observed_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  models_json TEXT NOT NULL CHECK(json_valid(models_json)),
  capability_hash TEXT NOT NULL,
  PRIMARY KEY(owner_id,room_key,workspace_id,binding_epoch,role_key,source_hash),
  UNIQUE(owner_id,room_key,workspace_id,binding_epoch,role_key,observed_at),
  UNIQUE(owner_id,room_key,workspace_id,binding_epoch,role_key,capability_hash)
);

-- Immutable selection revisions allow an in-flight work item to retain the
-- exact requested choice even if the owner changes it before the receipt.
CREATE TABLE IF NOT EXISTS local_role_preferences (
  owner_id TEXT NOT NULL,
  room_key TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  binding_epoch TEXT NOT NULL,
  role_key TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK(revision>0),
  capability_hash TEXT NOT NULL,
  model TEXT NOT NULL,
  effort TEXT,
  requested_at TEXT NOT NULL,
  preference_hash TEXT NOT NULL,
  CHECK (effort IS NULL OR effort IN ('none','minimal','low','medium','high','xhigh','max','ultra')),
  PRIMARY KEY(owner_id,room_key,workspace_id,binding_epoch,role_key,revision),
  FOREIGN KEY(owner_id,room_key,workspace_id,binding_epoch,role_key,capability_hash)
    REFERENCES local_role_capabilities(owner_id,room_key,workspace_id,binding_epoch,role_key,capability_hash)
);
