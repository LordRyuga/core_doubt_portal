-- ==========================================================
-- Project EMPOWER - Supabase PostgreSQL Schema & Seed
-- Run this in your Supabase Project -> SQL Editor
-- ==========================================================

-- 1. Create Tables
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('mentor', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS doubts (
  id TEXT PRIMARY KEY,
  reference_code TEXT NOT NULL UNIQUE,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  handle TEXT NOT NULL DEFAULT 'Curious Student',
  content TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'answered', 'clarification_needed', 'flagged')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS responses (
  id TEXT PRIMARY KEY,
  doubt_id TEXT NOT NULL UNIQUE REFERENCES doubts(id) ON DELETE CASCADE,
  mentor_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Indexes for High Performance
CREATE INDEX IF NOT EXISTS idx_doubts_refcode ON doubts(reference_code);
CREATE INDEX IF NOT EXISTS idx_doubts_status ON doubts(status);
CREATE INDEX IF NOT EXISTS idx_doubts_category ON doubts(category_id);
CREATE INDEX IF NOT EXISTS idx_doubts_created ON doubts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_responses_doubt ON responses(doubt_id);

-- 3. Seed Categories
INSERT INTO categories (id, name, slug, description, sort_order) VALUES
  ('cat-comp-basics', 'Computer Basics', 'computer-basics', 'Hardware, Windows, keyboard shortcuts, files, and internet basics.', 1),
  ('cat-cyber-safety', 'Cyber Safety', 'cyber-safety', 'Online safety, passwords, avoiding scams, and protecting personal info.', 2),
  ('cat-ai-ml', 'AI and ML', 'ai-and-ml', 'How Artificial Intelligence, ChatGPT, robots, and algorithms work.', 3),
  ('cat-stem-careers', 'STEM Careers', 'stem-careers', 'Careers in engineering, software, science, and guidance for higher education.', 4),
  ('cat-school-subjects', 'School Subjects', 'school-subjects', 'Help with Science, Math, Computer Science, and school tech projects.', 5),
  ('cat-other', 'Other', 'other', 'Any general technology or curiosity question!', 6)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order;

-- 4. Seed Default Admin & Mentor (Password: empower2026!)
INSERT INTO users (id, username, password_hash, display_name, role) VALUES
  ('usr-admin-1', 'admin', '$2a$10$Tlyg8W3XCTMU0V.glYZOHu0Dih/.wd3fyxEOE2vCA9JcZ73NbE6Ju', 'CSC-399 Lead Coordinator', 'admin'),
  ('usr-mentor-1', 'mentor', '$2a$10$Tlyg8W3XCTMU0V.glYZOHu0Dih/.wd3fyxEOE2vCA9JcZ73NbE6Ju', 'Community Outreach Mentor', 'mentor')
ON CONFLICT (id) DO UPDATE SET
  password_hash = EXCLUDED.password_hash;
