ALTER TABLE polls ADD COLUMN IF NOT EXISTS poll_id VARCHAR(255);

UPDATE polls
SET poll_id = 'PO-' ||
              to_char(COALESCE(created_at, NOW()) AT TIME ZONE 'UTC', 'YYYYMMDD_HH24MISS') ||
              '-' || lpad(id::text, 8, '0')
WHERE poll_id IS NULL OR BTRIM(poll_id) = '';

ALTER TABLE polls ALTER COLUMN poll_id SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ux_polls_poll_id ON polls(poll_id);
