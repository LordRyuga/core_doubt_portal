# Antigravity Workspace Skills — CORE Portal

This directory houses the workspace-specific agent skills for the **CORE Portal** project.

## Installed Skills Catalog

### 1. Frontend & Mobile UI Engineering
- **[`frontend-mobile-development-component-scaffold`](./skills/frontend-mobile-development-component-scaffold/SKILL.md)** & **[`react-best-practices`](./skills/react-best-practices/SKILL.md)**
  - Mobile-first layouts (zero-breakpoint defaults, `sm:`, `md:`, `lg:` progressive enhancement).
  - Dynamic viewport units (`min-h-dvh`, `svh`) and safe-area insets (`env(safe-area-inset-bottom)`).
  - WCAG 2.1 AA/AAA accessible touch targets (≥44×44px hit-box with hit-slop expansion).
  - Mobile input ergonomics (preventing iOS auto-zoom with `text-base` ≥16px, `inputmode` optimization).
  - Lightweight bundle delivery (lazy loading Leaf dialogs/editors, icon tree-shaking, virtualization).

### 2. Full-Stack Orchestration & API Design
- **[`full-stack-orchestration-full-stack-feature`](./skills/full-stack-orchestration-full-stack-feature/SKILL.md)** & **[`api-design-principles`](./skills/api-design-principles/SKILL.md)**
  - 5-Tier architectural separation: Client UI -> REST Routes -> Role Middleware -> Domain Service -> Data Access Layer (DAL).
  - Predictable REST endpoints for student queries, status transitions, categories, and mentor replies.
  - Standardized JSON envelopes (`success`, `data`, `meta`, `error`) and semantic HTTP status codes.
  - End-to-end feature workflow from DB migration to optimistic UI mutation.

### 3. Security Auditing & Sentinel
- **[`security-sentinel`](./skills/security-sentinel/SKILL.md)** & **[`security-auditor`](./skills/security-auditor/SKILL.md)**
  - Role-Based Access Control (RBAC) dual-layer enforcement (`student`, `mentor`, `admin`).
  - Strict input validation via Zod and XSS sanitization (DOMPurify, URL protocol whitelist).
  - Student anonymity guarantee: strict stripping of PII (`student_id`, name, email, department) on anonymous queries (`is_anonymous = true`).
  - Defense against IDOR, parameter tampering, and credential leakage.

### 4. Database Schema Validation & Supabase Optimizer
- **[`supabase-optimizer`](./skills/supabase-optimizer/SKILL.md)** & **[`database-schema-validator`](./skills/database-schema-validator/SKILL.md)**
  - Relational schema modeling for queries, categories, status enums (`pending`, `in_review`, `resolved`, `closed`), and mentor replies.
  - Foreign key cascade integrity (`ON DELETE RESTRICT` for categories, `ON DELETE CASCADE` for replies).
  - Performance indexing (foreign key indexes, composite filter/sort B-Tree indexes, GIN full-text search).
  - Row Level Security (RLS) optimization with `(SELECT auth.uid())` statement caching.
