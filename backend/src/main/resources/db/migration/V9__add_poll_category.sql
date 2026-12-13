ALTER TABLE polls
    ADD COLUMN category VARCHAR(32);

UPDATE polls
SET category = 'TECHNOLOGY'
WHERE title IN (
    'Is Electric Vehicle the future of transportation?',
    'Best programming language for beginners in 2024?'
);

UPDATE polls
SET category = 'BUSINESS'
WHERE title = 'Should remote work be a permanent option?';

UPDATE polls
SET category = 'SCIENCE'
WHERE title = 'Upcoming: Climate change policy priorities';
