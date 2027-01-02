CREATE TABLE IF NOT EXISTS tasks (id TEXT PRIMARY KEY, title TEXT NOT NULL, state TEXT NOT NULL, summary TEXT NOT NULL, updated_at TEXT NOT NULL, link TEXT);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, task_id TEXT NOT NULL, occurred_at TEXT NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL, detail TEXT NOT NULL, link TEXT);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS events_task_time ON events(task_id, occurred_at DESC);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL);
