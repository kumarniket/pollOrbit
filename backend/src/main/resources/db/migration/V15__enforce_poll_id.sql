ALTER TABLE polls ALTER COLUMN poll_id SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ux_polls_poll_id ON polls(poll_id);
