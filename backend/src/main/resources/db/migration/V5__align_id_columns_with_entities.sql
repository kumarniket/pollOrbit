ALTER TABLE districts DROP CONSTRAINT districts_state_id_fkey;
ALTER TABLE poll_options DROP CONSTRAINT poll_options_poll_id_fkey;
ALTER TABLE polls DROP CONSTRAINT polls_country_id_fkey;
ALTER TABLE polls DROP CONSTRAINT polls_creator_id_fkey;
ALTER TABLE polls DROP CONSTRAINT polls_district_id_fkey;
ALTER TABLE polls DROP CONSTRAINT polls_state_id_fkey;
ALTER TABLE states DROP CONSTRAINT states_country_id_fkey;
ALTER TABLE votes DROP CONSTRAINT votes_option_id_fkey;
ALTER TABLE votes DROP CONSTRAINT votes_poll_id_fkey;
ALTER TABLE votes DROP CONSTRAINT votes_user_id_fkey;

ALTER TABLE users ALTER COLUMN id TYPE BIGINT;
ALTER TABLE polls ALTER COLUMN id TYPE BIGINT;
ALTER TABLE polls ALTER COLUMN creator_id TYPE BIGINT;
ALTER TABLE polls ALTER COLUMN country_id TYPE BIGINT;
ALTER TABLE polls ALTER COLUMN state_id TYPE BIGINT;
ALTER TABLE polls ALTER COLUMN district_id TYPE BIGINT;
ALTER TABLE poll_options ALTER COLUMN id TYPE BIGINT;
ALTER TABLE poll_options ALTER COLUMN poll_id TYPE BIGINT;
ALTER TABLE votes ALTER COLUMN id TYPE BIGINT;
ALTER TABLE votes ALTER COLUMN poll_id TYPE BIGINT;
ALTER TABLE votes ALTER COLUMN user_id TYPE BIGINT;
ALTER TABLE votes ALTER COLUMN option_id TYPE BIGINT;
ALTER TABLE countries ALTER COLUMN id TYPE BIGINT;
ALTER TABLE states ALTER COLUMN id TYPE BIGINT;
ALTER TABLE states ALTER COLUMN country_id TYPE BIGINT;
ALTER TABLE districts ALTER COLUMN id TYPE BIGINT;
ALTER TABLE districts ALTER COLUMN state_id TYPE BIGINT;

ALTER SEQUENCE users_id_seq AS BIGINT;
ALTER SEQUENCE polls_id_seq AS BIGINT;
ALTER SEQUENCE poll_options_id_seq AS BIGINT;
ALTER SEQUENCE votes_id_seq AS BIGINT;
ALTER SEQUENCE countries_id_seq AS BIGINT;
ALTER SEQUENCE states_id_seq AS BIGINT;
ALTER SEQUENCE districts_id_seq AS BIGINT;

ALTER TABLE districts
    ADD CONSTRAINT districts_state_id_fkey
    FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE CASCADE;
ALTER TABLE poll_options
    ADD CONSTRAINT poll_options_poll_id_fkey
    FOREIGN KEY (poll_id) REFERENCES polls(id) ON DELETE CASCADE;
ALTER TABLE polls
    ADD CONSTRAINT polls_country_id_fkey FOREIGN KEY (country_id) REFERENCES countries(id),
    ADD CONSTRAINT polls_creator_id_fkey FOREIGN KEY (creator_id) REFERENCES users(id),
    ADD CONSTRAINT polls_district_id_fkey FOREIGN KEY (district_id) REFERENCES districts(id),
    ADD CONSTRAINT polls_state_id_fkey FOREIGN KEY (state_id) REFERENCES states(id);
ALTER TABLE states
    ADD CONSTRAINT states_country_id_fkey
    FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE CASCADE;
ALTER TABLE votes
    ADD CONSTRAINT votes_option_id_fkey FOREIGN KEY (option_id) REFERENCES poll_options(id),
    ADD CONSTRAINT votes_poll_id_fkey FOREIGN KEY (poll_id) REFERENCES polls(id),
    ADD CONSTRAINT votes_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id);
