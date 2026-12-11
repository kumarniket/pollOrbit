CREATE TABLE countries (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(10) NOT NULL UNIQUE
);

CREATE TABLE states (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    country_id INTEGER REFERENCES countries(id) ON DELETE CASCADE
);

CREATE TABLE districts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    state_id INTEGER REFERENCES states(id) ON DELETE CASCADE
);

-- Seed India
INSERT INTO countries (name, code) VALUES ('India', 'IN');

-- Seed some states for India (id=1 assumed)
INSERT INTO states (name, country_id) VALUES
    ('Andhra Pradesh', 1),
    ('Arunachal Pradesh', 1),
    ('Assam', 1),
    ('Bihar', 1),
    ('Chhattisgarh', 1),
    ('Goa', 1),
    ('Gujarat', 1),
    ('Haryana', 1),
    ('Himachal Pradesh', 1),
    ('Jharkhand', 1),
    ('Karnataka', 1),
    ('Kerala', 1),
    ('Madhya Pradesh', 1),
    ('Maharashtra', 1),
    ('Manipur', 1),
    ('Meghalaya', 1),
    ('Mizoram', 1),
    ('Nagaland', 1),
    ('Odisha', 1),
    ('Punjab', 1),
    ('Rajasthan', 1),
    ('Sikkim', 1),
    ('Tamil Nadu', 1),
    ('Telangana', 1),
    ('Tripura', 1),
    ('Uttar Pradesh', 1),
    ('Uttarakhand', 1),
    ('West Bengal', 1);

-- Sample districts for a few states
-- West Bengal (id varies, would need dynamic lookup in real seed)
-- This is simplified - in production use a proper seed script
