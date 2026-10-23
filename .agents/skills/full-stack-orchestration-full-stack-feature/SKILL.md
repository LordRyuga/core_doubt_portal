---
name: full-stack-orchestration-full-stack-feature
description: Guides clean architectural separation between client UI, REST routes, role-based middleware, domain services, and database access when implementing full-stack features. Use when building end-to-end features, authoring REST API routes, creating role authorization middleware, structuring backend service layers, or connecting frontend state to backend APIs.
---

# Full-Stack Feature Orchestration

This skill guides developers through the end-to-end design, implementation, and wiring of full-stack features in the CORE portal with clean separation of concerns.

## When to Use This Skill
- Building a new feature that touches database, backend API, auth guards, and frontend UI.
- Structuring REST API routes, controllers, and input/output contracts.
- Implementing or auditing role-based access control (RBAC) middleware (`student`, `mentor`, `admin`).
- Refactoring fat route handlers into isolated domain services and data access layers (DAL).
- Wiring client-side queries/mutations with optimistic UI updates.

---

## 1. The 5-Layer Architectural Pattern

Never bypass intermediate layers. Maintain strict one-way dependency flow:

```
[ Layer 1: Client UI & Mutation Hooks ]
                  │
                  ▼ (HTTP / JSON REST)
[ Layer 2: API Route Handlers / Controllers ]
                  │
                  ▼
[ Layer 3: Role-Based Middleware / Auth Guards ]
                  │
                  ▼
[ Layer 4: Domain Service / Business Logic ]
                  │
                  ▼
[ Layer 5: Data Access Layer (DAL) / Supabase ]
```

### Layer Responsibilities

| Layer | Responsibility | What It Must NEVER Do |
|---|---|---|
| **Layer 1: Client UI & Hooks** | Renders views, handles touch/mobile ergonomics, manages optimistic state via TanStack Query/SWR. | Never import backend database clients, call service-role keys, or make unauthenticated assumptions. |
| **Layer 2: Route Handlers** | Parses HTTP request, validates request body/params with Zod, dispatches to service, formats HTTP status codes and JSON envelope. | Never write direct SQL queries, execute business logic rules, or swallow authentication context. |
| **Layer 3: Role Middleware** | Verifies session JWT/cookie, resolves user profile, checks RBAC permissions (`student`, `mentor`, `admin`). | Never alter business entity state or perform frontend formatting. |
| **Layer 4: Domain Service** | Enforces business rules and state machines (e.g. valid status transitions, anonymity masking, notification dispatch). | Never handle HTTP `Request`/`Response` objects or parse headers. |
| **Layer 5: Data Access (DAL)** | Executes parameterized database queries, runs transactions, interfaces with Supabase/PostgreSQL. | Never evaluate user permissions directly (delegated to DB RLS + Service). |

---

## 2. Standardized REST API Contract

### Resource Endpoints (CORE Portal)
- `GET /api/queries`: List queries (paginated, filtered by category/status).
- `POST /api/queries`: Submit query (handles student ID, category, priority, anonymity flag).
- `GET /api/queries/:id`: Fetch query details + mentor replies.
- `PATCH /api/queries/:id/status`: Transition query status (`pending` -> `in_review` -> `resolved` -> `closed`).
- `POST /api/queries/:id/replies`: Post mentor reply or follow-up note.
- `GET /api/categories`: Fetch active query categories.

### Standardized Response Envelopes

#### Success Envelope (200 OK / 201 Created)
```json
{
  "success": true,
  "data": {
    "id": "c1f7a0b3-9e42-4f65-8b1a-2895fbc13098",
    "title": "Clarification on Midsem Project Guidelines",
    "status": "pending",
    "category": { "id": "cat_1", "name": "Academic" },
    "isAnonymous": true,
    "createdAt": "2026-10-24T03:45:00Z"
  },
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 1,
    "hasNext": false
  }
}
```

#### Failure Envelope (4xx / 5xx)
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN_ROLE",
    "message": "Only mentors or administrators can transition query status to in_review.",
    "details": [
      {
        "field": "role",
        "issue": "User role 'student' is not authorized for this action."
      }
    ]
  }
}
```

### HTTP Status Code Guide
- `200 OK`: Read, non-creating actions, successful updates.
- `201 Created`: Resource created successfully.
- `204 No Content`: Successful deletion without response body.
- `400 Bad Request`: Payload validation failed (e.g., Zod parsing error).
- `401 Unauthorized`: Missing, expired, or invalid session token.
- `403 Forbidden`: Authenticated user lacks role permissions.
- `404 Not Found`: Entity with specified ID does not exist.
- `409 Conflict`: Business state conflict (e.g. replying to an already closed query).
- `422 Unprocessable Content`: Domain semantic failure.
- `500 Internal Server Error`: Unhandled server exception (sanitized message sent to client).

---

## 3. End-to-End Orchestration Workflow

When building a new full-stack feature, follow this sequential execution path:

### Step 1: Database Schema & Migration
- Define PostgreSQL table schema, column constraints (`CHECK`, `NOT NULL`, `DEFAULT`), foreign key references, and enum types.
- Write Supabase Row-Level Security (RLS) policies and performance indexes.

### Step 2: Data Access Layer (DAL)
- Implement repository/data access functions with strict TypeScript return types.
- Ensure all queries are parameterized to prevent SQL injection.

### Step 3: Domain Service Layer
- Create `src/services/<domain>.service.ts`.
- Encapsulate business rules:
  - Enforce status transition state machines.
  - Apply student anonymity mask if `is_anonymous = true` when sending data to non-admin roles.
  - Trigger notifications or audit logs.

### Step 4: Role-Based Auth Guard & Middleware
- Create or apply role guard (`withRole(['mentor', 'admin'])`).
- Validate incoming session and extract `userId` and `role`.

### Step 5: Route Handler (API Controller)
- Create `src/app/api/<resource>/route.ts`.
- Validate incoming payload with Zod schema.
- Call Domain Service and wrap in standard JSON response envelope.

### Step 6: Client Mutation Hook & UI Integration
- Create custom React hook utilizing TanStack Query (`useMutation` / `useQuery`).
- Implement optimistic UI updates for instant touch responsiveness.
- Connect to mobile-first UI components.

---

## References & Examples
- Route handler and service example: [Full-Stack Query Route Example](./examples/QueryRouteHandler.example.ts)
- Architecture reference: [5-Layer Architecture Deep Dive](./references/architecture-rules.md)
