---
name: database-schema-validator
description: Validates database schemas, relational integrity, enum consistency, foreign keys, cascade rules, and query performance. Use when designing, reviewing, or validating database schemas, migrations, or ORM models for queries, categories, status enums, and mentor reply relations.
---

# Database Schema Validator

This skill enforces relational integrity, constraint validation, status enum invariants, and indexing best practices for database schemas in the CORE portal.

## When to Use This Skill
- Reviewing or validating SQL migrations, DDL statements, or ORM schema definitions (Prisma, Drizzle, Supabase).
- Verifying foreign key relationships and cascade rules (`RESTRICT`, `CASCADE`, `SET NULL`).
- Checking status enums (`pending`, `in_review`, `resolved`, `closed`) and priority enums.
- Auditing indexes on foreign keys and high-frequency filter columns.

---

## 1. Schema Validation Checklist

### A. Relational Integrity & Keys
- [ ] Primary Keys: Every table must have a primary key (`uuid DEFAULT gen_random_uuid()`).
- [ ] Foreign Keys: Every foreign relationship must explicitly define delete semantics:
  - Query -> Category: `ON DELETE RESTRICT` (Category cannot be deleted while queries exist).
  - Query -> Student: `ON DELETE CASCADE`.
  - Mentor Reply -> Query: `ON DELETE CASCADE`.
  - Mentor Reply -> Mentor: `ON DELETE RESTRICT`.

### B. Enums & Status State Machines
- [ ] Enums are defined at the database level (`query_status`, `query_priority`, `user_role`).
- [ ] Valid status transitions:
  - `pending` -> `in_review` (Mentor assigned / viewing)
  - `in_review` -> `resolved` (Mentor reply accepted)
  - `resolved` -> `closed` (Ticket finalized by student or admin)
  - Re-opening: `resolved` -> `in_review` (if follow-up inquiry made)

### C. Constraint Enforcement
- [ ] `NOT NULL` on essential fields (`title`, `description`, `category_id`, `student_id`).
- [ ] Text length constraints (`CHECK (char_length(title) >= 5 AND char_length(title) <= 200)`).
- [ ] Unique constraints on category slugs and user emails.

---

## 2. Performance & Security Validation
- All foreign keys must have corresponding B-Tree indexes.
- Status and category filtering columns must be indexed in composite with `created_at DESC`.
- For Supabase projects, all tables must have Row Level Security (RLS) enabled with optimized `(SELECT auth.uid())` statements.

*For complete SQL migration schemas and performance optimization queries, see [supabase-optimizer](../supabase-optimizer/SKILL.md).*
