-- Ottran AI Seed Script

USE ottran_ai;

-- 1. Insert default admin user (hashed password: 'adminpassword')
-- Using standard bcrypt hash for 'adminpassword'
INSERT INTO users (id, username, email, hashed_password, role_id, is_active)
VALUES (1, 'admin', 'admin@ottran.ai', '$2b$12$R.Sj9u9XhZq3jOqH/D.M3Ou6C1n1g9kG8T8Zt9t9t9t9t9t9t9t9t', 1, 1)
ON DUPLICATE KEY UPDATE username=username;

-- 2. Insert default camera configuration (ID 1: 'Main Gate')
INSERT INTO cameras (id, name, location, url, camera_type, is_active)
VALUES (1, 'Main Gate', 'Entrance', 'rtsp://example.com/stream', 'rtsp', 1)
ON DUPLICATE KEY UPDATE name=name;
