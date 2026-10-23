---
name: security-sentinel
description: Audits role authorization guards, input validation/sanitization (XSS/content safety), and anonymization checks across full-stack applications. Use when auditing API endpoints, verifying RBAC policies, securing user-generated content, preventing student deanonymization, or conducting pre-deployment security reviews.
---

# Security Sentinel - Full-Stack Security Auditor

This skill provides comprehensive audit protocols, validation rules, and threat mitigation checklists for the CORE portal, focusing on role authorization guards, input sanitization/XSS prevention, and privacy/anonymization checks.

## When to Use This Skill
- Auditing new or modified API routes and server actions for role authorization guards.
- Reviewing input validation schemas and content sanitization (rich text, markdown, attachments).
- Verifying student anonymization guarantees (preventing PII leaks on anonymous tickets).
- Conducting pre-merge or pre-deployment security assessments.
- Reviewing Supabase Row-Level Security (RLS) policies against unauthorized reads/writes.

---

## 1. Audit Domain 1: Role Authorization Guards (RBAC)

The CORE portal enforces three distinct roles: `student`, `mentor`, and `admin`.

### Role Permission Matrix
| Capability | Student | Mentor | Admin |
|---|:---:|:---:|:---:|
| Create Query | Yes | No | Yes |
| View Own Queries (Full details) | Yes | N/A | Yes |
| View Open/Category Queries | Public only | All in category | All |
| View Anonymous Author PII | **NEVER** | **NEVER** | Yes (Audit only) |
| Post Mentor Reply | No | Yes | Yes |
| Mark Query `in_review` / `resolved` | No | Yes | Yes |
| Delete/Moderate Any Query | No | No | Yes |
| Manage Categories | No | No | Yes |

### Mandatory Guard Verifications
1. **Never Rely Solely on Client-Side UI**:
   Hiding a button in React does not secure an endpoint. Every server route (`POST`, `PATCH`, `DELETE`) and data fetching route must independently verify caller session and role.
2. **Dual-Layer Defense**:
   - Layer A: API Route Middleware / Auth Guard (immediate rejection with `401`/`403`).
   - Layer B: Database Row-Level Security (RLS) policies (Postgres engine refuses unauthorized access even if code has a bug).
3. **Privilege Escalation Check**:
   Ensure user profile updating endpoints disallow modifying one's own `role` field. `role` changes must be restricted to admin-only routes.

---

## 2. Audit Domain 2: Input Validation & Content Safety (XSS)

### Strict Input Schema Validation
- All incoming request bodies and query parameters must be validated through strict Zod schemas.
- Enforce length constraints on user text inputs (`title`: max 200 chars; `description`: min 10 chars, max 10,000 chars) to prevent payload exhaustion / denial of service.

### Markdown & Rich Text Sanitization
User queries and mentor replies often support Markdown formatting.
1. **Never use raw `dangerouslySetInnerHTML`** without a strict HTML sanitizer (DOMPurify or `sanitize-html`).
2. **Strict Tag Whitelist**:
   Allowed tags: `p`, `br`, `strong`, `em`, `u`, `code`, `pre`, `blockquote`, `ul`, `ol`, `li`, `a`, `h2`, `h3`, `h4`.
   Disallowed tags: `script`, `iframe`, `object`, `embed`, `form`, `input`, `button`, `svg`, `math`, `link`, `style`.
3. **Strict Protocol Whitelist**:
   Links (`<a>`) may ONLY use `http://`, `https://`, or `mailto:`.
   Explicitly strip and block:
   - `javascript:` (e.g., `<a href="javascript:alert(1)">`)
   - `data:text/html`
   - `vbscript:`
4. **Link Attribute Hardening**:
   Every rendered anchor tag must automatically include `target="_blank"` and `rel="noopener noreferrer"` to prevent reverse tabnabbing.

---

## 3. Audit Domain 3: Student Anonymization Checks

When a student submits a query with `is_anonymous: true`, the platform makes a strict privacy guarantee.

### Anonymization Invariants
1. **Zero PII Exposure to Mentors & Peers**:
   - The API response payload for anonymous queries MUST omit:
     - `student_id` (or replace with null / sanitized token)
     - `student_name` (display `Anonymous Student`)
     - `email`
     - `department`
     - `avatar_url`
     - IP address or network identifiers
2. **DTO Projection Filtering**:
   - Strip the author PII at the database query or service layer **before** serializing the response to JSON:
     ```ts
     function maskAnonymousQuery(query: QueryEntity, viewerRole: UserRole, viewerId: string) {
       if (!query.is_anonymous || viewerRole === 'admin' || query.student_id === viewerId) {
         return query; // Author and Admin can see original author details
       }
       // Mask for mentors and other students
       const { student_id, author_name, author_email, ...safeData } = query;
       return {
         ...safeData,
         student_id: null,
         author_name: 'Anonymous Student',
         author_email: null,
       };
     }
     ```
3. **Notification Anonymity**:
   - Mentor notification emails/alerts must state *"A student asked a question in [Category]"* without mentioning student names or email addresses.
4. **File Upload Metadata Scrubbing**:
   - If students upload screenshots or attachments, ensure file metadata (EXIF geolocation, camera/phone serial numbers, author metadata) is stripped before saving to storage.

---

## 4. Security Audit Checklist

Run through this checklist for every PR or security review:

- [ ] **Auth Check**: Does the endpoint verify authentication before doing any processing?
- [ ] **Role Guard Check**: Is the endpoint restricted to the minimum required role(s)?
- [ ] **Input Sanitization**: Is user-supplied text run through a strict HTML sanitizer before display?
- [ ] **XSS Vectors**: Are `javascript:` URIs blocked in links and image sources?
- [ ] **Anonymity Audit**: If `is_anonymous = true`, does any PII reach mentors or peer students?
- [ ] **Database RLS**: Is Row-Level Security enabled on the underlying table with corresponding policies?
- [ ] **Secret Leaks**: Are `SUPABASE_SERVICE_ROLE_KEY` and private keys confined to server-only code?
- [ ] **Error Hygiene**: Do error responses return generic messages rather than raw database stack traces?

---

## References & Examples
- Sanitizer & Masking Utilities: [Security Sanitizer Example](./examples/security-sanitizer.example.ts)
- Comprehensive Audit Rules: [Security Sentinel Checklist](./references/security-audit-rules.md)
