# Full-Stack Layer Separation Architecture Rules

## 1. Client UI & Presentation Boundaries
- Components and client hooks live in `src/components` and `src/hooks`.
- Client files **never** directly import server database libraries (`@supabase/ssr` with service keys, `pg`, direct database secrets).
- Client state updates should use optimistic mutations with rollback capabilities.

## 2. API Route Handlers (Next.js App Router / Express)
- Handlers live in `src/app/api/<resource>/route.ts`.
- Responsibilities:
  1. Header and HTTP parsing.
  2. Invoking session extraction and role check.
  3. Validating DTOs with Zod.
  4. Forwarding clean domain models to the service layer.
  5. Returning HTTP status codes and uniform JSON response envelopes.
- Under no circumstances should raw database queries or complex SQL strings be placed directly inside `route.ts`.

## 3. Role-Based Middleware & Auth Guards
- Every non-public route must verify the user's active session.
- Roles in CORE Portal:
  - `student`: Standard student participant.
  - `mentor`: Assigned mentor answering queries and managing statuses.
  - `admin`: Platform administrator with full overrides and moderation privileges.
- Return `401 Unauthorized` when authentication token is missing or invalid.
- Return `403 Forbidden` when user identity is confirmed, but role lacks required clearance.

## 4. Domain Service Layer
- Lives in `src/services/<domain>.service.ts`.
- Encapsulates pure business invariants:
  - Can a ticket be resolved without any mentor replies? (No)
  - Can a mentor see student PII on an anonymous ticket? (No)
  - Who can close a ticket? (The original student author or an admin)
- Does not depend on Next.js `NextRequest` or `NextResponse`. Services can be unit tested in isolation without HTTP mocking.

## 5. Data Access Layer (DAL)
- Lives in `src/lib/dal` or `src/lib/repositories`.
- Handles communication with Supabase/PostgreSQL.
- Applies parameterized inputs and returns database entities.
- Relies on database Row-Level Security (RLS) as a secondary defense layer.
