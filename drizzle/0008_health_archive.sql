CREATE TABLE IF NOT EXISTS health_archive_batches (
 seq INTEGER PRIMARY KEY AUTOINCREMENT,
 owner TEXT NOT NULL, room TEXT NOT NULL, batch_id TEXT NOT NULL, hash TEXT NOT NULL,
 source_system TEXT NOT NULL, source_kind TEXT NOT NULL CHECK(source_kind IN ('watch','diet','measurement','training')),
 source_revision TEXT NOT NULL, observed_at TEXT NOT NULL, data_through TEXT,
 coverage TEXT NOT NULL CHECK(coverage IN ('complete','partial')), committed_at TEXT NOT NULL,
 UNIQUE(owner,room,batch_id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS health_archive_batch_scope ON health_archive_batches(owner,room,seq);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS health_archive_batch_source ON health_archive_batches(owner,room,source_kind,observed_at,seq);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS health_archive_day_fields (
 owner TEXT NOT NULL, room TEXT NOT NULL, source_system TEXT NOT NULL,
 day TEXT NOT NULL, field TEXT NOT NULL, value_json TEXT NOT NULL CHECK(json_valid(value_json)),
 quality TEXT NOT NULL CHECK(quality IN ('complete','partial','missing','unknown')),
 source_ref TEXT NOT NULL, version_at TEXT NOT NULL, revision TEXT NOT NULL, hash TEXT NOT NULL,
 batch_seq INTEGER NOT NULL REFERENCES health_archive_batches(seq),
 PRIMARY KEY(owner,room,source_system,day,field,version_at,revision)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS health_archive_day_scope ON health_archive_day_fields(owner,room,day,field,source_system,version_at,batch_seq);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS health_archive_events (
 owner TEXT NOT NULL, room TEXT NOT NULL, source_system TEXT NOT NULL,
 stable_id TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('workout','meal','sleep','body','note')),
 event_day TEXT CHECK(event_day IS NOT NULL OR kind='note'),
 record_json TEXT NOT NULL CHECK(json_valid(record_json)),
 source_ref TEXT NOT NULL, version_at TEXT NOT NULL, revision TEXT NOT NULL, hash TEXT NOT NULL,
 batch_seq INTEGER NOT NULL REFERENCES health_archive_batches(seq),
 PRIMARY KEY(owner,room,source_system,stable_id,version_at,revision)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS health_archive_event_scope ON health_archive_events(owner,room,source_system,stable_id,version_at,batch_seq);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS health_archive_event_day ON health_archive_events(owner,room,event_day);
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS health_archive_batch_conflict BEFORE INSERT ON health_archive_batches
WHEN EXISTS (
 SELECT 1 FROM health_archive_batches AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.batch_id=NEW.batch_id AND old.hash<>NEW.hash
)
BEGIN
 SELECT RAISE(ABORT,'HA_BATCH_CONFLICT');
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS health_archive_source_kind_conflict BEFORE INSERT ON health_archive_batches
WHEN EXISTS (
 SELECT 1 FROM health_archive_batches AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.source_kind<>NEW.source_kind
)
BEGIN
 SELECT RAISE(ABORT,'HA_SOURCE_KIND_CONFLICT');
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS health_archive_day_conflict BEFORE INSERT ON health_archive_day_fields
WHEN EXISTS (
 SELECT 1 FROM health_archive_day_fields AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.day=NEW.day AND old.field=NEW.field AND old.version_at=NEW.version_at
 AND old.revision=NEW.revision AND old.hash<>NEW.hash
)
BEGIN
 SELECT RAISE(ABORT,'HA_DAY_VERSION_CONFLICT');
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS health_archive_event_conflict BEFORE INSERT ON health_archive_events
WHEN EXISTS (
 SELECT 1 FROM health_archive_events AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.stable_id=NEW.stable_id AND old.version_at=NEW.version_at AND old.revision=NEW.revision
 AND old.hash<>NEW.hash
)
BEGIN
 SELECT RAISE(ABORT,'HA_EVENT_VERSION_CONFLICT');
END;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS health_archive_batch_source_kind ON health_archive_batches(owner,room,source_system,source_kind);
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS health_archive_day_retraction_version BEFORE INSERT ON health_archive_day_fields
WHEN json_type(NEW.value_json,'$.value')='null'
 AND NOT EXISTS (
 SELECT 1 FROM health_archive_day_fields AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.day=NEW.day AND old.field=NEW.field AND old.version_at=NEW.version_at
 AND old.revision=NEW.revision AND old.hash=NEW.hash
 )
 AND (NOT EXISTS (
 SELECT 1 FROM health_archive_day_fields AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.day=NEW.day AND old.field=NEW.field
 ) OR EXISTS (
 SELECT 1 FROM health_archive_day_fields AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.day=NEW.day AND old.field=NEW.field AND old.version_at>=NEW.version_at
 ))
BEGIN
 SELECT RAISE(ABORT,'HA_DAY_VERSION_CONFLICT');
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS health_archive_event_retraction_version BEFORE INSERT ON health_archive_events
WHEN json_type(NEW.record_json,'$.record')='null'
 AND NOT EXISTS (
 SELECT 1 FROM health_archive_events AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.stable_id=NEW.stable_id AND old.version_at=NEW.version_at
 AND old.revision=NEW.revision AND old.hash=NEW.hash
 )
 AND (NOT EXISTS (
 SELECT 1 FROM health_archive_events AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.stable_id=NEW.stable_id
 ) OR EXISTS (
 SELECT 1 FROM health_archive_events AS old
 WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.source_system=NEW.source_system
 AND old.stable_id=NEW.stable_id AND old.version_at>=NEW.version_at
 ))
BEGIN
 SELECT RAISE(ABORT,'HA_EVENT_VERSION_CONFLICT');
END;
