-- Public local explicit conversations, binding authority, requests and
-- durable dispatch intents/receipts. No provider/session identifiers or
-- native execution credentials stored here.
CREATE TABLE IF NOT EXISTS local_bridge_binding (
 owner_id TEXT NOT NULL, room_key TEXT NOT NULL, workspace_id TEXT NOT NULL,
 binding_epoch TEXT NOT NULL, state TEXT NOT NULL CHECK(state IN ('unpaired','challenge_pending','paired','revoked','hold')),
 token_sha256 TEXT, verified_at TEXT, updated_at TEXT NOT NULL,
 PRIMARY KEY(owner_id,room_key)
);
CREATE TABLE IF NOT EXISTS local_agent_conversations (
 owner_id TEXT NOT NULL, room_key TEXT NOT NULL, workspace_id TEXT NOT NULL, binding_epoch TEXT NOT NULL,
 role_key TEXT NOT NULL CHECK(role_key IN ('jarvis','captain','peter','banner','hawkeye','widow','reed')),
 conversation_id TEXT NOT NULL, next_turn INTEGER NOT NULL DEFAULT 1,
 PRIMARY KEY(owner_id,room_key,conversation_id),
 UNIQUE(owner_id,room_key,binding_epoch,role_key)
);
CREATE TABLE IF NOT EXISTS local_agent_requests (
 owner_id TEXT NOT NULL, room_key TEXT NOT NULL, workspace_id TEXT NOT NULL, binding_epoch TEXT NOT NULL,
 conversation_id TEXT NOT NULL, turn INTEGER NOT NULL, request_id TEXT NOT NULL, payload_sha256 TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('chat','task')),
 task_id TEXT, source_request_id TEXT,
 role_key TEXT NOT NULL CHECK(role_key IN ('jarvis','captain','peter','banner','hawkeye','widow','reed')),
 project_id TEXT CHECK(project_id IS NULL OR project_id IN ('project-1','project-2','project-3','project-4')),
 title TEXT NOT NULL, message TEXT NOT NULL, request_event_id TEXT NOT NULL UNIQUE,
 created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('awaiting_binding','queued','claimed','dispatch_intent','dispatched','working','completed','failed','hold','converted')),
 claim_id TEXT, claimant_sha256 TEXT, lease_until TEXT, pending_receipt_id TEXT,
 executor_kind TEXT CHECK(executor_kind IS NULL OR executor_kind IN ('dot-root','dot-child','codex-thread','local-agent')),
 executor_alias TEXT, executor_observed_at TEXT,
 requested_preference_json TEXT CHECK(requested_preference_json IS NULL OR json_valid(requested_preference_json)),
 execution_config_json TEXT CHECK(execution_config_json IS NULL OR json_valid(execution_config_json)),
 preference_status TEXT NOT NULL DEFAULT 'none' CHECK(preference_status IN ('none','pending','matched','different','unconfirmed','unsupported')),
 reply TEXT, reply_event_id TEXT, reply_in_task_chat INTEGER NOT NULL DEFAULT 0 CHECK(reply_in_task_chat IN (0,1)), replied_at TEXT,
 last_error TEXT,
 PRIMARY KEY(owner_id,room_key,request_id),
 UNIQUE(owner_id,room_key,conversation_id,turn),
 UNIQUE(owner_id,room_key,source_request_id),
 CHECK((kind='chat' AND task_id IS NULL AND project_id IS NULL AND source_request_id IS NULL) OR (kind='task' AND task_id IS NOT NULL AND project_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS local_agent_requests_queue ON local_agent_requests(owner_id,room_key,binding_epoch,state,created_at,request_id);
CREATE INDEX IF NOT EXISTS local_agent_requests_role ON local_agent_requests(owner_id,room_key,role_key,created_at,request_id);
CREATE UNIQUE INDEX IF NOT EXISTS local_agent_requests_claim ON local_agent_requests(owner_id,room_key,claim_id) WHERE claim_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS local_agent_requests_task_active ON local_agent_requests(owner_id,room_key,task_id) WHERE task_id IS NOT NULL AND state NOT IN ('completed','failed','converted');
CREATE TABLE IF NOT EXISTS local_agent_request_works (
 owner_id TEXT NOT NULL, room_key TEXT NOT NULL, workspace_id TEXT NOT NULL,binding_epoch TEXT NOT NULL,
 request_id TEXT NOT NULL, work_id TEXT NOT NULL, intent_sha256 TEXT NOT NULL, intent_ref TEXT NOT NULL,
 role_key TEXT NOT NULL CHECK(role_key IN ('jarvis','captain','peter','banner','hawkeye','widow','reed')),
 purpose TEXT NOT NULL CHECK(purpose IN ('execute','review','aggregate')),
 review_of_work_id TEXT, revises_work_id TEXT,
 executor_kind TEXT NOT NULL CHECK(executor_kind IN ('dot-root','dot-child','codex-thread','local-agent')),
 executor_alias TEXT NOT NULL, execution_ref TEXT,
 requested_preference_json TEXT CHECK(requested_preference_json IS NULL OR json_valid(requested_preference_json)),
 execution_config_json TEXT CHECK(execution_config_json IS NULL OR json_valid(execution_config_json)),
 preference_status TEXT NOT NULL DEFAULT 'none' CHECK(preference_status IN ('none','pending','matched','different','unconfirmed','unsupported')),
 summary TEXT NOT NULL, state TEXT NOT NULL CHECK(state IN ('intent','dispatched','working','completed','failed','hold')),
 verdict TEXT CHECK(verdict IS NULL OR verdict IN ('pass','revise','fail')),
 created_at TEXT NOT NULL, updated_at TEXT NOT NULL, observed_at TEXT, last_error TEXT,
 PRIMARY KEY(owner_id,room_key,request_id,work_id),
 UNIQUE(owner_id,room_key,work_id), UNIQUE(owner_id,room_key,intent_ref),
 FOREIGN KEY(owner_id,room_key,request_id) REFERENCES local_agent_requests(owner_id,room_key,request_id)
);
CREATE TABLE IF NOT EXISTS local_agent_request_receipts (
 owner_id TEXT NOT NULL, room_key TEXT NOT NULL, request_id TEXT NOT NULL, receipt_id TEXT NOT NULL,
 work_id TEXT, source_ref TEXT NOT NULL, payload_sha256 TEXT NOT NULL,
 payload_json TEXT NOT NULL CHECK(json_valid(payload_json)), projected_event_json TEXT CHECK(projected_event_json IS NULL OR json_valid(projected_event_json)),
 state TEXT NOT NULL CHECK(state IN ('pending','applied','hold')), event_id TEXT, applied_at TEXT,error_code TEXT,
 PRIMARY KEY(owner_id,room_key,request_id,receipt_id), UNIQUE(owner_id,room_key,receipt_id), UNIQUE(owner_id,room_key,source_ref),
 FOREIGN KEY(owner_id,room_key,request_id) REFERENCES local_agent_requests(owner_id,room_key,request_id)
);
CREATE INDEX IF NOT EXISTS local_agent_receipts_event ON local_agent_request_receipts(event_id);

CREATE TABLE IF NOT EXISTS local_agent_execution_refs (
 owner_id TEXT NOT NULL, room_key TEXT NOT NULL, execution_ref TEXT NOT NULL,
 request_id TEXT NOT NULL, work_id TEXT NOT NULL, receipt_id TEXT NOT NULL,
 PRIMARY KEY(owner_id,room_key,execution_ref),
 UNIQUE(owner_id,room_key,work_id),
 UNIQUE(owner_id,room_key,receipt_id),
 FOREIGN KEY(owner_id,room_key,request_id,work_id) REFERENCES local_agent_request_works(owner_id,room_key,request_id,work_id)
);
