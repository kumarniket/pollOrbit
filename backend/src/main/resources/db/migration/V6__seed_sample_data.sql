-- Seed sample users
INSERT INTO users (auth0_id, email, username, role) VALUES
    ('auth0|sample1', 'admin@pollorbit.com', 'Admin User', 'ADMIN'),
    ('auth0|sample2', 'sarah@pollorbit.com', 'Sarah Chen', 'USER'),
    ('auth0|sample3', 'rajesh@pollorbit.com', 'Rajesh Kumar', 'USER'),
    ('auth0|sample4', 'priya@pollorbit.com', 'Priya Sharma', 'USER')
ON CONFLICT (auth0_id) DO NOTHING;

-- Seed sample polls
INSERT INTO polls (creator_id, title, description, start_time, end_time, status, country_id, state_id)
SELECT
    u.id,
    'Is Electric Vehicle the future of transportation?',
    'A comprehensive poll on the future of mobility and sustainable transportation. With major automakers committing to electric lineups and governments setting ambitious EV targets, we want to know what you think about the transition to electric vehicles.',
    NOW() - INTERVAL '2 days',
    NOW() + INTERVAL '7 days',
    'LIVE',
    c.id,
    s.id
FROM users u
CROSS JOIN countries c
CROSS JOIN states s
WHERE u.auth0_id = 'auth0|sample2'
  AND c.name = 'India'
  AND s.name = 'Maharashtra'
ON CONFLICT DO NOTHING;

INSERT INTO polls (creator_id, title, description, start_time, end_time, status, country_id, state_id)
SELECT
    u.id,
    'Should remote work be a permanent option?',
    'With the pandemic changing how we work, many companies are adopting hybrid models. Should remote work be a permanent option for all knowledge workers?',
    NOW() - INTERVAL '1 day',
    NOW() + INTERVAL '14 days',
    'LIVE',
    c.id,
    s.id
FROM users u
CROSS JOIN countries c
CROSS JOIN states s
WHERE u.auth0_id = 'auth0|sample3'
  AND c.name = 'India'
  AND s.name = 'Karnataka'
ON CONFLICT DO NOTHING;

INSERT INTO polls (creator_id, title, description, start_time, end_time, status, country_id)
SELECT
    u.id,
    'Best programming language for beginners in 2024?',
    'There are many programming languages to choose from. Which one do you think is best for someone starting their coding journey today?',
    NOW() - INTERVAL '3 days',
    NOW() + INTERVAL '10 days',
    'LIVE',
    c.id
FROM users u
CROSS JOIN countries c
WHERE u.auth0_id = 'auth0|sample4'
  AND c.name = 'India'
ON CONFLICT DO NOTHING;

INSERT INTO polls (creator_id, title, description, start_time, end_time, status, country_id, state_id)
SELECT
    u.id,
    'Upcoming: Climate change policy priorities',
    'What should be the top priority for climate change policy in the next 5 years? This poll will go live soon.',
    NOW() + INTERVAL '2 days',
    NOW() + INTERVAL '30 days',
    'UPCOMING',
    c.id,
    s.id
FROM users u
CROSS JOIN countries c
CROSS JOIN states s
WHERE u.auth0_id = 'auth0|sample2'
  AND c.name = 'India'
  AND s.name = 'Delhi'
ON CONFLICT DO NOTHING;

-- Seed poll options for the first poll (EV poll)
INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'Yes, absolutely - EVs are the future'
FROM polls p
WHERE p.title = 'Is Electric Vehicle the future of transportation?'
ON CONFLICT DO NOTHING;

INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'Maybe, but infrastructure needs improvement first'
FROM polls p
WHERE p.title = 'Is Electric Vehicle the future of transportation?'
ON CONFLICT DO NOTHING;

INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'No, hydrogen/alternative fuels are better'
FROM polls p
WHERE p.title = 'Is Electric Vehicle the future of transportation?'
ON CONFLICT DO NOTHING;

INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'Unsure - need more information'
FROM polls p
WHERE p.title = 'Is Electric Vehicle the future of transportation?'
ON CONFLICT DO NOTHING;

-- Seed poll options for the second poll (Remote work)
INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'Yes, fully remote should be standard'
FROM polls p
WHERE p.title = 'Should remote work be a permanent option?'
ON CONFLICT DO NOTHING;

INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'Hybrid model is best'
FROM polls p
WHERE p.title = 'Should remote work be a permanent option?'
ON CONFLICT DO NOTHING;

INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'No, office work is better for collaboration'
FROM polls p
WHERE p.title = 'Should remote work be a permanent option?'
ON CONFLICT DO NOTHING;

-- Seed poll options for the third poll (Programming language)
INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'Python'
FROM polls p
WHERE p.title = 'Best programming language for beginners in 2024?'
ON CONFLICT DO NOTHING;

INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'JavaScript/TypeScript'
FROM polls p
WHERE p.title = 'Best programming language for beginners in 2024?'
ON CONFLICT DO NOTHING;

INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'Java'
FROM polls p
WHERE p.title = 'Best programming language for beginners in 2024?'
ON CONFLICT DO NOTHING;

INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'C#'
FROM polls p
WHERE p.title = 'Best programming language for beginners in 2024?'
ON CONFLICT DO NOTHING;

INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'Go/Rust'
FROM polls p
WHERE p.title = 'Best programming language for beginners in 2024?'
ON CONFLICT DO NOTHING;

-- Seed poll options for the fourth poll (Climate change - upcoming)
INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'Renewable energy transition'
FROM polls p
WHERE p.title = 'Upcoming: Climate change policy priorities'
ON CONFLICT DO NOTHING;

INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'Carbon pricing/tax'
FROM polls p
WHERE p.title = 'Upcoming: Climate change policy priorities'
ON CONFLICT DO NOTHING;

INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'Reforestation & conservation'
FROM polls p
WHERE p.title = 'Upcoming: Climate change policy priorities'
ON CONFLICT DO NOTHING;

INSERT INTO poll_options (poll_id, option_text)
SELECT p.id, 'Sustainable agriculture'
FROM polls p
WHERE p.title = 'Upcoming: Climate change policy priorities'
ON CONFLICT DO NOTHING;