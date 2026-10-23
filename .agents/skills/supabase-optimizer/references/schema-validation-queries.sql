-- ==========================================================
-- Schema Audit & Validation Queries (Run in Supabase SQL Editor)
-- ==========================================================

-- 1. Check for Missing Foreign Key Indexes
-- Unindexed foreign keys cause slow CASCADE deletes and join bottlenecks.
SELECT
    tc.table_schema,
    tc.table_name,
    kcu.column_name,
    tc.constraint_name
FROM
    information_schema.table_constraints AS tc
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
WHERE
    tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_schema NOT IN ('pg_catalog', 'information_schema')
    AND NOT EXISTS (
        SELECT 1
        FROM pg_index i
        JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
        JOIN pg_class c ON c.oid = i.indrelid
        JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = tc.table_schema
          AND c.relname = tc.table_name
          AND a.attname = kcu.column_name
    );

-- 2. Verify Row-Level Security (RLS) is Enabled on All Public Tables
SELECT
    schemaname,
    tablename,
    rowsecurity
FROM
    pg_tables
WHERE
    schemaname = 'public'
    AND rowsecurity = false;
-- EXPECTED: Zero rows. If any table appears, run: ALTER TABLE <tablename> ENABLE ROW LEVEL SECURITY;

-- 3. Audit Enum Values
SELECT
    t.typname AS enum_name,
    e.enumlabel AS enum_value
FROM
    pg_type t
    JOIN pg_enum e ON t.oid = e.enumtypid
ORDER BY
    enum_name, e.enumsortorder;
