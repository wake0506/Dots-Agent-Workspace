-- Immutable owner-scoped declaration for future tasks only. No historical backfill.
CREATE TABLE IF NOT EXISTS task_project_assignments (
 owner_id TEXT NOT NULL,
 source_room_key TEXT NOT NULL,
 task_id TEXT NOT NULL REFERENCES tasks(id),
 project_id TEXT NOT NULL CHECK(project_id IN ('project-1','project-2','project-3','project-4')),
 PRIMARY KEY(owner_id,source_room_key,task_id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS task_project_group ON task_project_assignments(owner_id,source_room_key,project_id,task_id);
