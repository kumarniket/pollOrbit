INSERT INTO districts (name, state_id)
SELECT sample_district.name, state.id
FROM (
    VALUES
        ('Mumbai', 'Maharashtra'),
        ('Pune', 'Maharashtra'),
        ('Bengaluru Urban', 'Karnataka'),
        ('Mysuru', 'Karnataka'),
        ('Kolkata', 'West Bengal'),
        ('New Delhi', 'Delhi')
) AS sample_district(name, state_name)
JOIN states state ON state.name = sample_district.state_name
JOIN countries country ON country.id = state.country_id AND country.code = 'IN'
WHERE NOT EXISTS (
    SELECT 1
    FROM districts existing
    WHERE existing.name = sample_district.name
      AND existing.state_id = state.id
);
