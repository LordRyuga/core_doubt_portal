---
name: security-auditor
description: Audits role authorization guards, input validation/sanitization (XSS/content safety), and anonymization checks. Use when performing security code reviews, auditing RBAC middleware, checking database RLS policies, or verifying student privacy protections.
---

# Security Auditor

This skill provides full-stack security audit checklists, threat modeling procedures, and penetration verification for the CORE portal platform.

## When to Use This Skill
- Auditing code changes for authorization vulnerabilities (IDOR, missing role checks).
- Reviewing user input sanitization to prevent Cross-Site Scripting (XSS).
- Verifying that student anonymity guarantees are preserved across all layers.
- Validating Supabase Row-Level Security (RLS) policies against data leakage.

---

## 1. Audit Focus Areas

### A. Role Authorization Guards
- Verify that every API route checks session authentication and role clearance (`student`, `mentor`, `admin`).
- Ensure mutations verify resource ownership (prevent Insecure Direct Object References).
- Cross-reference with [security-sentinel](../security-sentinel/SKILL.md).

### B. Input Validation & Sanitization
- Ensure all inputs are validated using Zod.
- Strip HTML tags or sanitize user markdown using an approved DOMPurify configuration.
- Disallow `javascript:` and unsafe URL protocols in user-submitted links.

### C. Anonymity Enforcement
- Guarantee that queries marked `is_anonymous = true` never disclose student PII to mentors or peer students.
- Check database query projections and DTO serialization for accidental author disclosure.

---

## 2. Audit Workflow

1. **Route Inventory**: List all endpoints in `src/app/api` and check auth decorators.
2. **Role Matrix Verification**: Test each route with student, mentor, admin, and unauthenticated mock callers.
3. **Payload Inspection**: Send malicious XSS vectors and verify that sanitizers neutralize scripts.
4. **Anonymity Trace**: Inspect JSON responses for `student_id` or author names on anonymous tickets.
