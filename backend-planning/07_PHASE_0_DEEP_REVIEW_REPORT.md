# 07 — Phase 0 Deep Planning Review Report

**Date**: 2026-11-27  
**Branch**: `backend-integration` (`4c027958fe6c32dedddd0e275323a9be97cc5c98`)  
**Scope**: Deep, read-only review of `backend-planning/01–06`, `frontend/src/`, `documentation/`, and Git state before Phase 1.

---

## 1. Repository & Responsibility Boundary Verification

- **Git State**: Verified clean working tree on `backend-integration`, zero configured remotes (`git remote -v` empty), `frontend-approved` and annotated tag `carenest-frontend-v1.0.0-approved` untouched, and `/backend-planning/` excluded locally via `.git/info/exclude`.
- **Developer vs. Client Separation**:
  - **Developer-owned**: NestJS modular monolith (`/api/v1`, Swagger `/api/docs`), Mongoose schemas/indexes, RBAC + District/Scheme ABAC, business workflows, input/file validation, audit logging, and clean integration ports (`OtpProviderPort`, `PaymentGatewayPort`, `DocumentStoragePort`).
  - **Strictly Client-owned (Excluded from Developer Implementation)**:
    1. **MSG91 / real OTP delivery** (no fake OTP shipped as production functionality).
    2. **Razorpay / real payment processing & live webhook secrets** (no client-controlled "mark paid" or fake webhook).
    3. **AWS / Hosting / Production deployment / Live launch** (and S3 bucket provisioning if chosen for private file storage).

---

## 2. Review of Existing Planning Docs (`01`–`06`) Against Codebase & MongoDB Atlas M0

### A. Architecture (`01_BACKEND_ARCHITECTURE.md`)

- **Assessment**: Sound modular monolith layout (`health`, `catalog`, `contact`, `hospitals`, `auth`, `citizens`, `documents`, `verification`, `payments`, `applications`, `admin`, `super-admin`, `audit`) with clean port boundaries (`OtpProviderPort`, `PaymentGatewayPort`, `DocumentStoragePort`).
- **Refinement Needed**:
  - Explicitly configure Mongoose connection pooling for **MongoDB Atlas M0** (`maxPoolSize: 10`, `serverSelectionTimeoutMS: 5000`) to avoid exhausting M0 shared-tier connection limits.

### B. MongoDB Atlas M0 Database Design (`02_DATABASE_DESIGN.md`)

- **M0 Tier Constraints (`512 MB` storage cap, shared RAM/CPU)**:
  1. **File Storage Risk**: Storing up to `5 MB` Citizen PDF/JPG/PNG documents in MongoDB GridFS will rapidly exhaust the `512 MB` M0 storage limit (~80–100 documents plus indexes). **Recommendation**: Use `DocumentStoragePort` backed by a **client-owned private AWS S3 bucket** (pre-signed URLs) rather than GridFS in staging/production.
  2. **Hospital Partial Name Search vs. `$text` Index**: `hospitalSearch.ts` performs **case-insensitive partial substring** matching (e.g., `"Apol"` -> `"Apollo"`). MongoDB's `$text` index matches whole stemmed words only and will miss partial substrings. On M0, use a normalized `nameLower` field with bounded `$regex` on the small `verified + real_verified` subset (no full collection scan across unverified records thanks to the `{ verificationStatus: 1, recordKind: 1 }` compound filter).
  3. **Missing Subdocument on `applications`**: `AdminApplicationDetailsPage.tsx` and `adminApplicationsUtils.ts` support **Internal Admin Notes** (`AdminInternalDemoNote`: `id`, `applicationId`, `authorLabel`, `content`, `createdAt`). `02_DATABASE_DESIGN.md` omitted `internalNotes[]` on the `applications` schema.
  4. **Lean Audit Payloads**: Keep `audit_logs` documents compact so M0's `512 MB` data + index budget is preserved.

### C. API Mapping Gaps (`03_API_MAPPING.md` vs. `frontend/src/`)

1. **Contact Form Contract Mismatch**:
   - `ContactPage.tsx` submits `{ fullName, email (required), mobileNumber (optional), topic ('plans' | 'schemes' | 'verification' | 'security_compliance' | 'general'), message, acknowledgeSimulation }`.
   - `02_DATABASE_DESIGN.md` and `03_API_MAPPING.md` listed `{ name, email?, mobile?, subject, message, language }`.
   - **Action**: Align `contact_inquiries` schema and `POST /api/v1/contact` DTO with `ContactPage.tsx` (`fullName`, `email` required, `mobileNumber` optional, `topic` enum, `message`, `language`); drop `acknowledgeSimulation` on backend transition.
2. **Missing Admin Internal Notes Endpoint**:
   - Add `POST /api/v1/admin/applications/:id/notes` (`{ content }`, validated length, writes `AuditLog`) to support `AdminApplicationDetailsPage.tsx`.
3. **Public & Super Admin Route Parity Confirmed**:
   - All other implemented routes in `router.tsx` (Public, Legal, Auth, Citizen Profile/Family/Documents/Verification/Receipt/Preferred Hospitals, Admin Dashboard/Applications/Profile, Super Admin Dashboard/Admins/Assignments/Audit Logs/Settings/Profile) are covered.
   - `/super-admin/applications` remains a reserved placeholder (`AdminReservedPageView`), and 15+ routes in `routes.ts` (Policies, Cards, Claims, Support, Citizen Scheme Applications, Super Admin Scheme/Hospital CRUD) are **not** wired in `router.tsx`.

### D. Authentication, Authorization & Security (`04`–`05`)

- **Strengths**: Strict role isolation (`citizen` / `admin` / `super_admin`), Argon2id passwords for Admin/Super Admin, rotating hashed refresh tokens with reuse detection, `AdminScopeGuard` enforcing **District + Scheme** intersection at the DB query level, server-side magic-byte file verification (`<= 5 MB` PDF/JPG/PNG), ₹50 `payment_pending` `409 Conflict` lock, server-computed `paidAt + 30 days` deadline only after verified webhook, and no cancellation/withdrawal endpoints.
- **Security Checks to Enforce in Phase 1+**:
  - `express-mongo-sanitize` / `$`-key stripping before Mongoose queries to prevent NoSQL operator injection.
  - Ensure `Admin` deactivation (`status: 'inactive'`) immediately invalidates active Admin API calls (`JwtAuthGuard` checks active status).
  - Never expose `storageKey`, `passwordHash`, `refreshTokenHash`, or raw stack traces in API responses or logs.

---

## 3. Consolidated Contradictions, Risks & Unresolved Decisions

| #   | Item                                            | Type                | Impact / Risk                                                                                                       | Decision Required From Client                                                                                                                               |
| --- | ----------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Citizen Auth before MSG91**                   | Missing Integration | `/auth/login` & `/auth/register` require OTP, but MSG91 is client-owned and fake OTP is forbidden.                  | Approve either a client-provided MSG91 sandbox or a `NODE_ENV=development`-only test adapter (hard-disabled in production).                                 |
| 2   | **Admin & Super Admin Auth Model**              | Missing Decision    | Currently demo-only login screens.                                                                                  | Confirm `email + Argon2id password` (+ optional TOTP MFA) vs. SSO/OIDC, and initial Super Admin bootstrap process.                                          |
| 3   | **Citizen Applications vs. Admin Applications** | Contradiction / Gap | Admin reviews District+Scheme `applications`, while Citizen `/citizen/applications/*` is not wired in `router.tsx`. | Confirm whether backend builds `applications` APIs for existing Admin workflows + seeded/future Citizen submission, or defers Citizen submission endpoints. |
| 4   | **Unwired `routes.ts` Modules**                 | Scope Clarification | Policies, Cards, Claims, Support, Super Admin Scheme/Hospital CRUD exist in `routes.ts` only.                       | Confirm Phases 1–7 cover **only** `router.tsx`-implemented features (plus `/super-admin/applications` if needed).                                           |
| 5   | **Document Storage vs. Atlas M0 `512 MB` Cap**  | Architecture Risk   | GridFS on M0 will fill `512 MB` rapidly with `5 MB` uploads.                                                        | Confirm **client-owned private AWS S3** via `DocumentStoragePort` (recommended) vs. temporary dev-only GridFS.                                              |
| 6   | **Data Retention Policy**                       | Compliance Decision | Soft-deleted `family_members`, `citizen_documents`, `contact_inquiries`, and `audit_logs` need retention rules.     | Confirm retention durations (especially to stay within Atlas M0 capacity).                                                                                  |

---

## 4. Readiness Verdict

**Phase 0 Deep Planning Investigation is COMPLETE.**  
The modular monolith architecture, Atlas M0 considerations, API contracts, security controls, and phased roadmap (Phases 1–7) are ready for implementation once you confirm the 6 open decisions above and authorize **Phase 1**.
