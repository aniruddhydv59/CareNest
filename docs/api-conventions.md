# Swasth Bharat Yojna API Conventions

**Base URL:** `/api/v1` (configured globally in `backend/src/main.ts`)  
**Last Updated:** 2026-12-08

---

## 1. URL & Naming Style

- **Paths:** Lowercase, plural, kebab-case nouns under `/api/v1`:
  - Examples: `/api/v1/catalog/plans`, `/api/v1/hospitals`, `/api/v1/citizen/family`, `/api/v1/citizen/applications`, `/api/v1/super-admin/audit-logs`.
  - Sub-actions use explicit resource nouns or clear action suffixes only when state transitions cannot be modeled cleanly as CRUD (`POST /auth/citizen/otp/request`, `POST /citizen/verification/confirm`, `PATCH /admin/applications/:id/status`).
- **JSON Properties & Query Params:** `camelCase` (`mobileNumber`, `districtCode`, `policyVersion`, `nextCursor`, `hasMore`).
- **Enum & Code Values:** `snake_case` (`owner_approved`, `under_review`, `south_delhi`, `super_admin`, `terms_of_service`).

---

## 2. Single Error Response Format & Error Codes

Every error thrown across the API is caught by `GlobalHttpExceptionFilter` (`backend/src/common/filters/global-http-exception.filter.ts`) and serialized into one canonical envelope:

```json
{
  "success": false,
  "statusCode": 400,
  "errorCode": "VALIDATION_ERROR",
  "message": "Validation failed",
  "details": ["pinCode must be exactly 6 digits"],
  "requestId": "req_e3c1e546-8c77-405a-85dc-5cb1a9ccc823",
  "timestamp": "2026-12-08T12:41:19.461Z"
}
```

### Standard `errorCode` Values
- `VALIDATION_ERROR` (`400`) — DTO / Zod boundary validation failure (`details` lists field errors)
- `BAD_REQUEST` (`400`) — Malformed input or business-rule rejection
- `UNAUTHORIZED` (`401`) — Missing, expired, or revoked JWT / refresh token
- `FORBIDDEN` (`403`) — Role mismatch (`RolesGuard`) or out-of-scope district/scheme (`AdminScopeGuard`)
- `NOT_FOUND` (`404`) — Missing resource or unapproved draft item
- `CONFLICT` (`409`) — Duplicate registration, duplicate assignment, or idempotency conflict
- `UNPROCESSABLE_ENTITY` (`422`) — Semantically invalid state transition
- `TOO_MANY_REQUESTS` (`429`) — Rate limit exceeded (includes `Retry-After` header)
- `INTERNAL_SERVER_ERROR` (`500`) — Unhandled server fault (stack traces stripped in production)
- `BAD_GATEWAY` (`502`) — Upstream integration error (MSG91 / Razorpay)
- `SERVICE_UNAVAILABLE` (`503`) — Circuit breaker OPEN, concurrency bulkhead full, or readiness probe failure

---

## 3. Boundary Input Validation

Every request body, query object, and path parameter MUST be validated at the controller boundary before reaching service logic:
- **Global Pipe:** `GlobalValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`) strips/rejects unknown properties on all DTOs.
- **Zod Boundary Validation:** Use `ZodValidationPipe` (`backend/src/common/pipes/zod-validation.pipe.ts`) for schema-validated payloads/env configs (returning `400 VALIDATION_ERROR` with field paths).
- **File Uploads:** `document-validation.util.ts` enforces 2 MB max size and magic-byte signature verification (`PDF`, `JPEG`, `PNG`).

---

## 4. Cursor-Based Pagination Format

All collection/list endpoints support **cursor-based pagination** via `?cursor=<opaque-base64url>&limit=<1..50>`:

```json
{
  "success": true,
  "data": [ ... ],
  "meta": {
    "limit": 20,
    "nextCursor": "eyJpZCI6IjY3NTIxYWJjLi4uIn0",
    "hasMore": true
  }
}
```

- **Rules:**
  - `limit` defaults to `10`–`20` and is capped at `50`–`100` depending on endpoint.
  - Fetch `limit + 1` rows sorted deterministically (including `_id` tie-breaker); if `rows.length > limit`, set `hasMore: true` and encode the last returned item's `_id` into `nextCursor` (`encodeCursor` / `decodeCursor` in `backend/src/common/dto/cursor-pagination.dto.ts`).
  - Legacy `page` / `total` / `totalPages` fields may remain in `meta` alongside `nextCursor` and `hasMore` during client transition.

---

## 5. Reading Auth & Scope/Org Context in Handlers

Controllers and services MUST NEVER trust `userId`, `role`, or `adminScope` supplied in request bodies or query strings:
1. **Authentication & Role:** Apply `@UseGuards(JwtAuthGuard, RolesGuard)` and `@Roles('citizen' | 'admin' | 'super_admin')` on protected controllers/routes.
2. **User Context:** Read identity exclusively via `@CurrentUser() user: AuthenticatedUser` (`user.userId`, `user.role`, `user.sessionId`).
3. **Admin Scope / Tenant Context:** Apply `AdminScopeGuard` and read assigned Districts + Schemes exclusively via `@CurrentAdminScope() scope: AdminScope`.
4. **Caching Rule:** All `/api/v1/auth`, `/citizen`, `/admin`, and `/super-admin` routes MUST return `Cache-Control: private, no-store`.

---

## 6. HTTP Status Codes

| Code | When Used |
| :--- | :--- |
| **`200 OK`** | Successful `GET`, `PUT`, `PATCH`, `DELETE` returning a body, or idempotent POST confirmations |
| **`201 Created`** | New resource created (`POST /family`, `POST /documents`, `POST /payment-orders`, `POST /admins`) |
| **`204 No Content`** | Successful action with intentionally empty body |
| **`304 Not Modified`** | Cached public catalog/fragment matched client `If-None-Match` ETag |
| **`400 Bad Request`** | DTO/Zod validation failure (`VALIDATION_ERROR`) or invalid parameters |
| **`401 Unauthorized`** | Invalid OTP/credentials, expired JWT, or revoked refresh session |
| **`403 Forbidden`** | Role guard or Admin District+Scheme scope violation |
| **`404 Not Found`** | Record missing, soft-deleted, or unapproved draft |
| **`409 Conflict`** | Duplicate mobile/record or assignment overlap requiring explicit confirmation |
| **`422 Unprocessable Entity`** | Valid syntax but invalid domain workflow state transition |
| **`429 Too Many Requests`** | `@Throttle` or account lockout triggered (`Retry-After` set) |
| **`500 / 502 / 503`** | Unexpected error (`500`), upstream gateway error (`502`), or open circuit breaker (`503`) |
