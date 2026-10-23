-- ==========================================================
-- CORE Portal Initial Schema Migration
-- Designed for Supabase / PostgreSQL
-- ==========================================================

-- 1. ENUMS
CREATE TYPE user_role AS ENUM ('student', 'mentor', 'admin');
CREATE TYPE query_status AS ENUM ('pending', 'in_review', 'resolved', 'closed');
CREATE TYPE query_priority AS ENUM ('low', 'medium', 'high', 'urgent');

-- 2. PROFILES (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'student',
  full_name text NOT NULL CHECK (char_length(full_name) >= 2),
  email text NOT NULL UNIQUE,
  department text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE CHECK (char_length(name) >= 2),
  slug text NOT NULL UNIQUE CHECK (char_length(slug) >= 2),
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. QUERIES (Student Tickets)
CREATE TABLE IF NOT EXISTS queries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) >= 5 AND char_length(title) <= 200),
  description text NOT NULL CHECK (char_length(description) >= 10),
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  status query_status NOT NULL DEFAULT 'pending',
  priority query_priority NOT NULL DEFAULT 'medium',
  is_anonymous boolean NOT NULL DEFAULT false,
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  assigned_mentor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 5. MENTOR REPLIES
CREATE TABLE IF NOT EXISTS mentor_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query_id uuid NOT NULL REFERENCES queries(id) ON DELETE CASCADE,
  mentor_id uuid NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  content text NOT NULL CHECK (char_length(content) >= 2),
  is_internal_note boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 6. STATUS CHANGE AUDIT LOG
CREATE TABLE IF NOT EXISTS query_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query_id uuid NOT NULL REFERENCES queries(id) ON DELETE CASCADE,
  changed_by uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  old_status query_status NOT NULL,
  new_status query_status NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ==========================================================
-- INDEXES
-- ==========================================================
CREATE INDEX IF NOT EXISTS idx_queries_category_id ON queries(category_id);
CREATE INDEX IF NOT EXISTS idx_queries_student_id ON queries(student_id);
CREATE INDEX IF NOT EXISTS idx_queries_assigned_mentor ON queries(assigned_mentor_id);
CREATE INDEX IF NOT EXISTS idx_queries_status_created ON queries(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_queries_category_status_created ON queries(category_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mentor_replies_query_id ON mentor_replies(query_id);
CREATE INDEX IF NOT EXISTS idx_mentor_replies_mentor_id ON mentor_replies(mentor_id);

-- GIN Full-text Search Index
CREATE INDEX IF NOT EXISTS idx_queries_fts ON queries USING GIN (
  to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, ''))
);
