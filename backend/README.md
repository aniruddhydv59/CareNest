# Swasth Bharat Yojna Production REST API Backend

> **Independent Public Health Assistance Platform API**
> Built strictly in accordance with Swasth Bharat Yojna Handoff Specifications and 14 Non-Negotiable Business Rules.

---

## 🏗️ Architecture & Technology Stack

- **Framework:** NestJS 11 + TypeScript (Strict Mode)
- **Database:** MongoDB 7.0 / MongoDB Atlas M0 with Mongoose ODM
- **Authentication:** JWT Access Token (15m) + SHA-256 Hashed Refresh Token (7d) with Token Replay Attack Detection
- **Password Hashing:** Argon2id
- **Security:** Helmet, CORS, Throttler (Rate Limiting), Global Sanitized Error Envelopes, Pino Structured Logging with PII Redaction
- **Documentation:** OpenAPI / Swagger (`/api/docs`, `/api/docs-json`)
- **Validation:** Strict Class-Validator + Zod Environment Fail-Fast Schema

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js >= 20.x
- MongoDB running locally on `127.0.0.1:27017` or MongoDB Atlas URI

### 2. Install & Configure
```bash
cd backend
npm install
cp .env.example .env
```

### 3. Seed Database
Seeds 4 insurance plans, 3 health schemes, 5 verified hospitals, admin users, assignments, and sample applications:
```bash
npm run seed
```

### 4. Run Development Server
```bash
npm run start:dev
```
- API Base URL: `http://localhost:4000/api/v1`
- Swagger OpenAPI Docs: `http://localhost:4000/api/docs`
- Health Probe: `http://localhost:4000/api/v1/health`

### 5. Run Tests & Verification
```bash
# Run all 60 unit tests across 9 test suites
npm run test

# Run TypeScript compile validation
npm run typecheck

# Run complete live E2E integration test suite against database
npm run verify:e2e:live

# Production build
npm run build
```

---

## 🔑 Default Seed Credentials for Testing

| Role | Identifier | Password / OTP | Permissions |
|---|---|---|---|
| **Citizen Demo** | Mobile: `9876543210` | OTP: `654321` | Profile (7/7 ready), Family, Documents, ₹50 Verification |
| **Active Admin** | `admin.delhi@carenest.invalid` | `AdminPassword2026!` | Scoped to South Delhi & Pune for PM-JAY & MJPJAY |
| **Inactive Admin** | `admin.inactive@carenest.invalid` | `AdminPassword2026!` | Blocked from login (`403 Forbidden`) |
| **Super Admin** | `superadmin@carenest.invalid` | `SuperAdminPass2026!` | Platform-wide governance, Admin toggle, Assignments, Audit |

---

## 📋 Comprehensive API Route Reference (`/api/v1`)

### 1. Public & Discovery
- `GET /api/v1/health` - Liveness & database connectivity check
- `GET /api/v1/catalog/plans` - List informational insurance plans
- `GET /api/v1/catalog/plans/:id` - Detailed plan comparison parameters
- `GET /api/v1/catalog/schemes` - Strictly returns `owner_approved` schemes only
- `GET /api/v1/catalog/schemes/:id` - Owner-approved scheme details (draft returns 404)
- `GET /api/v1/hospitals/locations` - State -> District -> PIN Code approved hierarchy
- `GET /api/v1/hospitals` - Search verified real hospitals only (demo fixtures filtered)
- `GET /api/v1/hospitals/:id` - Verified real hospital details
- `POST /api/v1/contact` - Rate-limited public inquiry submission

### 2. Authentication
- `POST /api/v1/auth/citizen/otp/request` - Dispatch OTP to Indian mobile (`6-9\d{9}`)
- `POST /api/v1/auth/citizen/otp/verify` - Verify OTP and issue JWT access + refresh tokens
- `POST /api/v1/auth/admin/login` - Admin login (blocks inactive admins with 403)
- `POST /api/v1/auth/super-admin/login` - Super Admin login
- `POST /api/v1/auth/refresh` - Refresh token rotation with reuse replay detection
- `POST /api/v1/auth/logout` - Revoke active session
- `GET /api/v1/auth/me` - Retrieve authenticated identity

### 3. Citizen Portal (`Role: citizen`)
- `GET /api/v1/citizen/profile` - Profile demographics & 7-field readiness score
- `PATCH /api/v1/citizen/profile` - Update demographics
- `GET /api/v1/citizen/family-members` - Owner-scoped family members list
- `POST /api/v1/citizen/family-members` - Add member (`spouse`, `child`, `parent` only)
- `GET /api/v1/citizen/family-members/:id` - Get family member
- `PATCH /api/v1/citizen/family-members/:id` - Update family member
- `DELETE /api/v1/citizen/family-members/:id` - Soft-delete family member
- `GET /api/v1/citizen/documents` - Owner-scoped documents metadata
- `POST /api/v1/citizen/documents` - Upload document (magic-byte validated PDF/JPG/PNG <=5MB)
- `GET /api/v1/citizen/documents/:id` - Document metadata
- `GET /api/v1/citizen/documents/:id/stream` - Stream document binary
- `DELETE /api/v1/citizen/documents/:id` - Soft-delete document
- `GET /api/v1/citizen/preferred-hospitals` - Saved preferred hospitals
- `POST /api/v1/citizen/preferred-hospitals` - Save verified real hospital
- `DELETE /api/v1/citizen/preferred-hospitals/:id` - Remove preferred hospital
- `GET /api/v1/citizen/verification` - Status & server-calculated remaining days
- `POST /api/v1/citizen/verification/payment-orders` - Initiate ₹50 verification fee (locks duplicate)
- `GET /api/v1/citizen/verification/receipt` - Printable legal receipt with 4 disclaimers

### 4. Payment Gateway Webhook (Server-to-Server)
- `POST /api/v1/webhooks/payment` - HMAC-SHA256 verified webhook; calculates 30-day window (`paidAt + 30 days`)

### 5. Admin Operational Portal (`Role: admin` + `AdminScopeGuard`)
- `GET /api/v1/admin/dashboard` - Scoped KPIs for assigned District + Scheme
- `GET /api/v1/admin/profile` - Administrator profile & active scope
- `GET /api/v1/admin/applications` - Scoped paginated applications query
- `GET /api/v1/admin/applications/:id` - Scoped application detail
- `POST /api/v1/admin/applications/:id/documents/:docId/review` - Review document (accept/correction-required)
- `POST /api/v1/admin/applications/:id/additional-document-requests` - Request additional document
- `PATCH /api/v1/admin/applications/:id/status` - Transition status (`ALLOWED_STATUS_TRANSITIONS`)

### 6. Super Admin Governance & Global Audit (`Role: super_admin`)
- `GET /api/v1/super-admin/dashboard` - Platform-wide volume, admin stats, and audit summary
- `GET /api/v1/super-admin/admins` - Paginated admin directory with assignments
- `GET /api/v1/super-admin/admins/:id` - Admin detail & effective scope
- `PATCH /api/v1/super-admin/admins/:id/status` - Toggle Active/Inactive status
- `PUT /api/v1/super-admin/assignments/:adminId` - Assign districts & schemes (with overlap detection)
- `GET /api/v1/super-admin/audit-logs` - Query immutable append-only audit trail
- `GET /api/v1/super-admin/settings` - Retrieve singleton platform display & contact settings
- `PATCH /api/v1/super-admin/settings` - Update settings (strictly rejects forbidden claims)
- `GET /api/v1/super-admin/profile` - Read Super Admin profile
- `PATCH /api/v1/super-admin/profile` - Update display profile

---

## 🛡️ The 14 Non-Negotiable Business Rules Enforced

1. **Independent Identity:** Swasth Bharat Yojna never represents government or insurer authority.
2. **Fixed ₹50 Verification Fee:** Strictly separate from insurance premiums.
3. **Server-Derived 30-Day Window:** Computed on the server (`paidAt + 30 days`); no client overrides.
4. **Family Relationships:** Strictly limited to `spouse`, `child`, `parent` (`self` is profile).
5. **Hospital Search Verification:** Returns strictly `verificationStatus: 'verified'` and `recordKind: 'real_verified'`. Insurer network & cashless claimed flags default to `false`.
6. **Health Schemes:** Public catalog returns strictly `approvalStatus: 'owner_approved'`.
7. **Role Isolation:** `citizen`, `admin`, `super_admin` have completely isolated auth flows and guards.
8. **7-Field Profile Readiness:** Prerequisite for ₹50 payment order creation.
9. **File Magic-Byte Check:** Server verifies binary file signatures for PDF, JPG, PNG (<= 5MB).
10. **Duplicate Payment Lock:** Active pending orders block duplicate attempts (`409 Conflict`).
11. **Admin Scope Guard:** Admins can only view and act on applications in their assigned District + Scheme.
12. **Status State Machine:** Status jumps follow strict lifecycle (`ALLOWED_STATUS_TRANSITIONS`).
13. **Overlap Conflict Detection:** Multi-admin assignment collisions require explicit confirmation.
14. **Immutable Audit Trail:** Append-only audit logs with no update or delete routes.
