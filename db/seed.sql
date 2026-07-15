-- SCERMS Seed Data
USE scerms;

-- ============================================
-- Default Admin User
-- Password: Admin@123 (bcrypt hash, salt rounds = 12)
-- ============================================
INSERT INTO users (name, email, password_hash, role) VALUES
('System Admin', 'admin@college.edu', '$2b$12$hnxtMXZK1dmovFBxgm7xkewhmoxdOtXbYjLsun58Ry4YiVz7HNw/W', 'admin');

-- ============================================
-- Sample Faculty User
-- Password: Faculty@123
-- ============================================
INSERT INTO users (name, email, password_hash, role) VALUES
('Dr. Priya Sharma', 'priya.sharma@college.edu', '$2b$12$hnxtMXZK1dmovFBxgm7xkewhmoxdOtXbYjLsun58Ry4YiVz7HNw/W', 'faculty');

-- ============================================
-- Sample Student User
-- Password: Student@123
-- ============================================
INSERT INTO users (name, email, password_hash, role) VALUES
('Aryan Kumar', 'aryan.kumar@college.edu', '$2b$12$hnxtMXZK1dmovFBxgm7xkewhmoxdOtXbYjLsun58Ry4YiVz7HNw/W', 'student');

-- ============================================
-- Sample Resources
-- ============================================
INSERT INTO resources (name, type, capacity, is_active) VALUES
('Main Auditorium', 'hall', 500, TRUE),
('Seminar Hall A', 'hall', 150, TRUE),
('Seminar Hall B', 'hall', 120, TRUE),
('Computer Lab 1', 'lab', 60, TRUE),
('Computer Lab 2', 'lab', 40, TRUE),
('Physics Lab', 'lab', 35, TRUE),
('Projector Unit 1', 'projector', 0, TRUE),
('Projector Unit 2', 'projector', 0, TRUE),
('PA System', 'equipment', 0, TRUE),
('Conference Room', 'hall', 30, TRUE),
('Workshop Lab', 'lab', 50, TRUE),
('Portable Mic Set', 'equipment', 0, TRUE);
