INSERT INTO users (name, email, password_hash, username, role)
VALUES ('Administrator', 'admin123@gmail.com', '$2b$12$kA2G.14syrN4ivWPJjT6m.gqU6kfRypCuNF8Fh8a5gA/nHy2Cde32', 'admin123@gmail.com', 'admin')
ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'admin';

INSERT INTO cities (name, country, country_code, region, latitude, longitude, cost_index, popularity, description, image_url)
VALUES
  ('Lisbon', 'Portugal', 'PT', 'Lisbon', 38.7223, -9.1393, 145, 95, 'Golden light, tiled streets, and Atlantic air.', 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=900'),
  ('Kyoto', 'Japan', 'JP', 'Kansai', 35.0116, 135.7681, 180, 92, 'Quiet lanes, tea houses, and ancient gardens.', 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=900'),
  ('Mexico City', 'Mexico', 'MX', 'Mexico City', 19.4326, -99.1332, 95, 89, 'A vibrant rhythm of art, food, and neighborhoods.', 'https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?w=900')
ON CONFLICT DO NOTHING;

INSERT INTO activities (city_id, name, description, category, duration_minutes, estimated_cost, image_url)
SELECT c.id, activity.name, activity.description, activity.category, activity.duration_minutes, activity.estimated_cost, activity.image_url
FROM cities c
CROSS JOIN (VALUES
  ('Fushimi Inari sunrise walk', 'Follow thousands of vermilion gates through the forest.', 'Culture', 120, 0, 'https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?w=800'),
  ('Tea ceremony in Gion', 'Learn the rituals of matcha with a local host.', 'Food & drink', 90, 48, 'https://images.unsplash.com/photo-1545048702-79362596cdc9?w=800'),
  ('Arashiyama bamboo grove', 'A peaceful afternoon among Kyoto’s iconic bamboo.', 'Outdoors', 150, 12, 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800')
) AS activity(name, description, category, duration_minutes, estimated_cost, image_url)
WHERE c.name = 'Kyoto'
AND NOT EXISTS (SELECT 1 FROM activities a WHERE a.city_id = c.id AND a.name = activity.name);

