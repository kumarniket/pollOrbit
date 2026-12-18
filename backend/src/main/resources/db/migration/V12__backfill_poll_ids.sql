ALTER TABLE polls ADD COLUMN IF NOT EXISTS poll_id VARCHAR(255);

UPDATE polls
SET poll_id = 'legacy-' || id::text
WHERE poll_id IS NULL OR BTRIM(poll_id) = '';
