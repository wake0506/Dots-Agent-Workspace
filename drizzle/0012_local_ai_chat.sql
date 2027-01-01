CREATE TABLE IF NOT EXISTS local_ai_requests (
  request_id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  user_text TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN('pending','completed','failed','unknown')),
  assistant_text TEXT,
  model TEXT,
  created_at TEXT NOT NULL,
  completed_at TEXT,
  provider_request_id TEXT,
  provider_response_id TEXT,
  error_code TEXT
);
CREATE INDEX IF NOT EXISTS local_ai_requests_profile ON local_ai_requests(profile_id,created_at,request_id);

CREATE TABLE IF NOT EXISTS local_plan_usage_intro(profile_id TEXT PRIMARY KEY, ack_at TEXT NOT NULL);
