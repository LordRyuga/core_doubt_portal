---
name: api-design-principles
description: Enforces RESTful API conventions, clean architectural layering (Client -> Route -> Middleware -> Service -> Data Access), request validation, consistent error responses, and idempotency. Use when creating or modifying REST routes, API controllers, or full-stack contracts.
---

# API Design Principles

This skill enforces consistent, secure, and developer-friendly REST API conventions and architectural layering across the CORE portal platform.

## When to Use This Skill
- Designing new REST endpoints or refactoring existing API routes.
- Enforcing standardized HTTP methods, resource naming, and query parameter patterns.
- Defining request validation schemas (Zod) and uniform JSON response envelopes.
- Implementing pagination (cursor vs. offset), error codes, and rate limiting.

---

## 1. RESTful URI & HTTP Method Conventions

### Resource Naming
- Use plural nouns for resources: `/api/queries`, `/api/categories`, `/api/mentors`.
- Use hierarchical nesting for sub-resources:
  - Sub-resource: `/api/queries/:queryId/replies`
  - Sub-resource action/status transition: `PATCH /api/queries/:queryId/status`

### HTTP Verb Semantics
- `GET`: Safe and idempotent read operations. Never mutates database records.
- `POST`: Non-idempotent resource creation or command execution.
- `PATCH`: Partial resource updates (e.g. changing status or assigning mentor).
- `PUT`: Complete resource replacement (avoid for partial state updates).
- `DELETE`: Idempotent resource removal.

---

## 2. Standardized Response Envelope

All API endpoints must return the standardized response structure:

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 54,
    "hasNext": true
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "STRING_ERROR_CODE",
    "message": "Human-readable description.",
    "details": []
  }
}
```

---

## 3. Pagination Standards
For lists (such as query lists or audit logs):
- Support query parameters: `page` (default: 1), `limit` (default: 20, max: 100).
- Support sorting: `sort_by` (e.g., `created_at`), `order` (`asc` | `desc`).
- Support filtering: `status` (`pending`, `in_review`, `resolved`), `category_id`.

---

## 4. Layer Separation
Always separate Route Handlers from Business Services and Database Access. Refer to [full-stack-orchestration-full-stack-feature](../full-stack-orchestration-full-stack-feature/SKILL.md) for full architectural guidelines.
