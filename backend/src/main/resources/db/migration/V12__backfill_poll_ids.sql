ALTER TABLE polls ADD COLUMN IF NOT EXISTS poll_id VARCHAR(255);

UPDATE polls
SET poll_id = 'PO-' || replace(gen_random_uuid()::text, '-', '')
WHERE poll_id IS NULL OR BTRIM(poll_id) = '';

ALTER TABLE polls ALTER COLUMN poll_id SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ux_polls_poll_id ON polls(poll_id);
