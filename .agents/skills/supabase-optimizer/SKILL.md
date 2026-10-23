---
name: supabase-optimizer
description: Validates and optimizes PostgreSQL and Supabase schemas, indexes, Row Level Security (RLS) policies, and performance for queries, categories, status enums, and mentor reply relations. Use when authoring database migrations, designing relational schemas, writing or optimizing RLS policies, or fixing query performance bottlenecks.
---

# Supabase Schema Optimizer & Relational Validator

This skill enforces relational data integrity, optimal indexing, and performant Row Level Security (RLS) policies for the CORE portal database.

## When to Use This Skill
- Designing or migrating database schemas for queries, categories, mentor replies, and user profiles.
- Validating status enum transitions, foreign key cascade actions, and field constraints.
- Auditing and optimizing Supabase Row Level Security (RLS) policies for performance and privacy.
- Adding targeted composite indexes, foreign key indexes, and full-text search indexes.
- Running automated database schema audits.

---

## 1. Relational Schema Architecture (CORE Portal)

### Custom Enum Types
```sql
CREATE TYPE user_role AS ENUM ('student', 'mentor', 'admin');
CREATE TYPE query_status AS ENUM ('pending', 'in_review', 'resolved', 'closed');
CREATE TYPE query_priority AS ENUM ('low', 'medium', 'high', 'urgent');
```

### Table Definitions & Foreign Key Rules

```
┌─────────────────┐       ┌─────────────────┐       ┌────────────────────────┐
│   categories    │       │     queries     │       │     mentor_replies     │
├─────────────────┤       ├─────────────────┤       ├────────────────────────┤
│ id (PK)         │◄──┐   │ id (PK)         │◄──┐   │ id (PK)                │
│ name            │   └───│ category_id(FK) │   └───│ query_id (FK CASCADE)  │
│ slug            │       │ student_id (FK) │──┐    │ mentor_id (FK)         │──┐
│ is_active       │       │ mentor_id (FK)  │  │    │ content                │  │
└─────────────────┘       │ status (enum)   │  │    │ is_internal_note       │  │
                          │ priority (enum) │  │    └────────────────────────┘  │
                          │ is_anonymous    │  │                                │
                          └─────────────────┘  │    ┌────────────────────────┐  │
                                               └───►│        profiles        │◄─┘
                                                    ├────────────────────────┤
                                                    │ id (PK -> auth.users)  │
                                                    │ role (enum)            │
                                                    │ full_name, email       │
                                                    └────────────────────────┘
```

#### Foreign Key Cascade Standards
- `queries.category_id` -> `REFERENCES categories(id) ON DELETE RESTRICT` (Prevent deleting categories that have active student queries).
- `queries.student_id` -> `REFERENCES profiles(id) ON DELETE CASCADE` (Remove queries if user account is permanently deleted).
- `queries.assigned_mentor_id` -> `REFERENCES profiles(id) ON DELETE SET NULL` (Unassign mentor if mentor account is removed).
- `mentor_replies.query_id` -> `REFERENCES queries(id) ON DELETE CASCADE` (Clean up replies when a query is deleted).
- `mentor_replies.mentor_id` -> `REFERENCES profiles(id) ON DELETE RESTRICT` (Preserve mentor audit trail).

---

## 2. Supabase Performance & Indexing Optimization

PostgreSQL **does not** automatically create indexes on foreign key columns. Unindexed foreign keys lead to table scans on joins and deletes.

### Mandatory Indexes

```sql
-- 1. Foreign Key Indexes
CREATE INDEX IF NOT EXISTS idx_queries_category_id ON queries(category_id);
CREATE INDEX IF NOT EXISTS idx_queries_student_id ON queries(student_id);
CREATE INDEX IF NOT EXISTS idx_queries_assigned_mentor ON queries(assigned_mentor_id);
CREATE INDEX IF NOT EXISTS idx_mentor_replies_query_id ON mentor_replies(query_id);
CREATE INDEX IF NOT EXISTS idx_mentor_replies_mentor_id ON mentor_replies(mentor_id);

-- 2. Composite Query Feed Filter & Sort Indexes
-- Optimized for: WHERE status = ? ORDER BY created_at DESC
CREATE INDEX IF NOT EXISTS idx_queries_status_created ON queries(status, created_at DESC);

-- Optimized for: WHERE category_id = ? AND status = ? ORDER BY created_at DESC
CREATE INDEX IF NOT EXISTS idx_queries_category_status_created ON queries(category_id, status, created_at DESC);

-- Optimized for student dashboard: WHERE student_id = ? ORDER BY created_at DESC
CREATE INDEX IF NOT EXISTS idx_queries_student_created ON queries(student_id, created_at DESC);

-- 3. Full-Text Search (GIN Index)
CREATE INDEX IF NOT EXISTS idx_queries_search_gin ON queries USING GIN (
  to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, ''))
);
```

---

## 3. Row Level Security (RLS) Optimization Rules

### The `(SELECT auth.uid())` Optimization Trap
- **Anti-pattern**: `USING (auth.uid() = student_id)`
  *Problem*: Calling `auth.uid()` directly forces Postgres to evaluate the auth context function once for every row scanned, destroying performance on large tables.
- **Optimized pattern**: `USING ((SELECT auth.uid()) = student_id)`
  *Why*: Wrapping in `(SELECT auth.uid())` allows the Postgres query planner to execute the function once per query statement and cache the scalar result.

### Production RLS Policies

```sql
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE mentor_replies ENABLE ROW LEVEL SECURITY;

-- 1. Categories: Anyone can read active categories
CREATE POLICY "Public read active categories"
  ON categories FOR SELECT
  USING (is_active = true);

-- 2. Queries: Read access
-- Students read their own queries or non-closed queries; Mentors/Admins read all
CREATE POLICY "Read queries based on role and ownership"
  ON queries FOR SELECT
  USING (
    student_id = (SELECT auth.uid())
    OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = (SELECT auth.uid()) AND role IN ('mentor', 'admin')
    )
    OR
    (is_anonymous = false AND status != 'closed')
  );

-- 3. Queries: Student insert
CREATE POLICY "Students can create queries"
  ON queries FOR INSERT
  WITH CHECK (
    student_id = (SELECT auth.uid())
  );

-- 4. Mentor Replies: Read policies (Protect internal notes from students)
CREATE POLICY "Read mentor replies"
  ON mentor_replies FOR SELECT
  USING (
    is_internal_note = false
    OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = (SELECT auth.uid()) AND role IN ('mentor', 'admin')
    )
  );

-- 5. Mentor Replies: Insert policies (Only mentors and admins)
CREATE POLICY "Mentors can post replies"
  ON mentor_replies FOR INSERT
  WITH CHECK (
    mentor_id = (SELECT auth.uid())
    AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = (SELECT auth.uid()) AND role IN ('mentor', 'admin')
    )
  );
```

---

## 4. Schema Validation Checklist

Before applying any migration:

- [ ] Are custom enums (`user_role`, `query_status`, `query_priority`) defined with explicit allowed values?
- [ ] Are foreign keys explicitly defined with appropriate cascade behaviors (`RESTRICT`, `CASCADE`, `SET NULL`)?
- [ ] Are indexes created for every foreign key column?
- [ ] Are composite indexes aligned with the most frequent `WHERE ... ORDER BY` access patterns?
- [ ] Is RLS enabled on every table, with `(SELECT auth.uid())` optimization applied?
- [ ] Are internal mentor notes shielded from student queries in RLS policies?
- [ ] Do text fields have check constraints to prevent zero-length or spam payloads?

---

## References & Examples
- Full SQL Migration: [Core Portal Schema Migration](./examples/001_initial_schema.sql)
- Schema Linter Script: [Schema Validation Queries](./references/schema-validation-queries.sql)
