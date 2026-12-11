ALTER TABLE polls ADD COLUMN country_id INTEGER REFERENCES countries(id);
ALTER TABLE polls ADD COLUMN state_id INTEGER REFERENCES states(id);
ALTER TABLE polls ADD COLUMN district_id INTEGER REFERENCES districts(id);
