-- Compare the manual per-day slot revision inside the same D1 transaction
-- that appends its batch and record. Unrelated archive sources do not contend.
CREATE TRIGGER IF NOT EXISTS health_archive_manual_body_cas
BEFORE INSERT ON health_archive_batches
WHEN NEW.source_system='owner-body-entry'
 AND NOT EXISTS (
   SELECT 1 FROM health_archive_batches old
   WHERE old.owner=NEW.owner AND old.room=NEW.room AND old.batch_id=NEW.batch_id AND old.hash=NEW.hash
 )
 AND (
   NEW.source_kind<>'measurement'
   OR length(NEW.source_revision)<>96
   OR substr(NEW.source_revision,1,10) NOT GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
   OR substr(NEW.source_revision,11,1)<>'|' OR substr(NEW.source_revision,32,1)<>'|'
   OR substr(NEW.source_revision,12,20) GLOB '*[^0-9]*'
   OR substr(NEW.source_revision,33,64) GLOB '*[^0-9a-f]*'
   OR CAST(substr(NEW.source_revision,12,20) AS INTEGER)<>COALESCE((
     SELECT MAX(batch_seq) FROM health_archive_events
     WHERE owner=NEW.owner AND room=NEW.room AND source_system=NEW.source_system AND kind='body'
       AND stable_id='body:'||substr(NEW.source_revision,1,10)
       AND event_day=substr(NEW.source_revision,1,10)
   ),0)
 )
BEGIN
 SELECT RAISE(ABORT,'HA_BODY_CAS_CONFLICT');
END;
