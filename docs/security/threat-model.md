# Swasth Bharat Yojna Threat Model (OWASP Top 10)

**Scope:** Swasth Bharat Yojna (`swasthbharatyojna.com`) — React + TypeScript SPA (`Vercel`) & NestJS + MongoDB Atlas + Supabase S3 API (`Render`), integrating MSG91 OTP and Razorpay Checkout/Webhooks.  
**Last Updated:** 2026-12-08

---

## 1. Protected Assets

| Asset ID | Category | Asset & Storage Location | Sensitivity |
| :--- | :--- | :--- | :--- |
| **A1** | User PII & Household Data | Citizen profiles (`citizens`), family members (`family_members`), nominee details, under-18 guardian details, preferred hospitals (`MongoDB Atlas`) | **High** (DPDP Personal Data) |
| **A2** | Private Verification Documents | Uploaded Aadhaar/Identity/Income proofs (`PDF`, `JPEG`, `PNG`) in private `Supabase Storage S3` bucket (`carenest-documents`) or `MongoDB GridFS` | **Critical** (Government ID / Financial PII) |
| **A3** | Accounts, Credentials & Sessions | Citizen OTP challenges (`SmsOtpProviderAdapter`), Admin/Super Admin `Argon2id` password hashes (`users`), Refresh token hashes (`sessions`), JWTs (`HttpOnly` cookies + Bearer) | **Critical** (Authentication & RBAC) |
| **A4** | Payments & Verification State | ₹50 verification orders, Razorpay Order/Payment IDs, UTR references, verification status (`payment_orders`, `member_verifications`) | **High** (Financial integrity) |
| **A5** | Governance, Consents & Audit Trails | Admin District+Scheme assignments (`admin_assignments`), platform settings, `consent_logs`, `audit_logs`, `data_grievances`, `erasure_retention_logs` | **High** (Compliance & non-repudiation) |
| **A6** | Public Catalog & Availability | Insurance plans, owner-approved schemes, 35,700+ verified hospitals, external integration quotas (MSG91, Razorpay, S3) | **Medium** (Integrity & availability) |

---

## 2. Entry Points Inventory (Endpoints, Uploads, Webhooks, Forms)

- **Authentication (`/api/v1/auth/*`):**
  - `POST /auth/citizen/check-mobile`, `POST /auth/citizen/otp/request`, `POST /auth/citizen/otp/verify`
  - `POST /auth/admin/login`, `POST /auth/super-admin/login`
  - `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`
  - *Forms:* `CitizenLoginPage`, `CitizenRegistrationPage` (with DPDP consent checkboxes), `OtpVerificationPage`, `AdminLoginPage`, `SuperAdminLoginPage`.
- **Citizen Portal (`/api/v1/citizen/*`):**
  - Profile & Preferences: `GET/PUT /citizen/profile`, `GET/POST/DELETE /citizen/hospitals/preferred/:hospitalId`
  - Family Roster: `GET/POST /citizen/family`, `GET/PUT/DELETE /citizen/family/:memberId`
  - **File Upload & Stream:** `GET /citizen/documents`, `POST /citizen/documents` (`multipart/form-data`), `GET/DELETE /citizen/documents/:documentId`, `GET /citizen/documents/:documentId/stream`
  - Applications: `GET/POST /citizen/applications`
  - DPDP & Account Lifecycle: `GET/PATCH /citizen/consents`, `GET /citizen/data-export`, `PUT /citizen/nominee`, `GET/POST /citizen/grievances`, `DELETE /citizen/account`
  - *Forms:* `EditProfilePage`, `FamilyMemberFormPage`, `DocumentFormPage`, `AccountSettingsPage`, `DeleteAccountPage` (`/delete-account`).
- **Payments & Webhooks (`/api/v1/citizen/verification/*`, `/api/v1/webhooks/payment`):**
  - `GET /citizen/verification`, `POST /citizen/verification/payment-orders`, `POST /citizen/verification/confirm`, `POST /citizen/verification/submit-utr`, `GET /citizen/verification/receipt`
  - **Webhooks:** `POST /api/v1/webhooks/payment`, `POST /api/v1/citizen/verification/webhook`
  - *Forms:* `VerificationPaymentPage`, Razorpay Checkout modal.
- **Admin Portal (`/api/v1/admin/*`):**
  - `GET /admin/dashboard`, `GET /admin/profile`, `GET /admin/applications`, `GET /admin/applications/:id`, `GET /admin/applications/:id/documents/:docId/stream`, `POST /admin/applications/:id/documents/:docId/review`, `POST /admin/applications/:id/additional-document-requests`, `PATCH /admin/applications/:id/status`
- **Super Admin Portal (`/api/v1/super-admin/*`):**
  - `GET /super-admin/dashboard`, `GET/POST /super-admin/admins`, `GET /super-admin/admins/:id`, `PATCH /super-admin/admins/:id/status`, `PUT /super-admin/assignments/:adminId`, `GET /super-admin/audit-logs`, `GET/PATCH /super-admin/settings`, `GET/PATCH /super-admin/profile`, `GET /super-admin/utr-payments`, `PATCH /super-admin/utr-payments/:citizenUserId/verify`
- **Public Catalog, Contact & Health (`/api/v1/catalog/*`, `/api/v1/hospitals/*`, `/api/v1/contact`, `/api/v1/health/*`):**
  - `GET /catalog/public-fragment` (HTML), `GET /catalog/plans`, `GET /catalog/plans/:id`, `GET /catalog/schemes`, `GET /catalog/schemes/:id`, `POST /contact`
  - `GET /hospitals/locations`, `GET /hospitals`, `GET /hospitals/:id`, `GET /health`, `GET /health/live`

---

## 3. OWASP Top 10 Threat Matrix

| Entry Point | OWASP Top 10 Threat | Likelihood | Impact | Risk | Mitigations We Have | Mitigations We Are Missing |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **`/api/v1/auth/*` & Login/Signup Forms** | **A07: Identification & Authentication Failures** (OTP brute-force, credential stuffing, session replay, token theft) | High | Critical | **High** | `Argon2id` password hashes; 15-min lockout after 5 failed attempts; `RateLimitGuard` + Upstash Redis `SharedRateLimitStore` (5 req/15m per IP & per email/mobile with `Retry-After`); `HttpOnly` signed JWT cookies; SHA-256 hashed refresh tokens with rotation & reuse-detection; `Cache-Control: private, no-store`; `CircuitBreaker` on MSG91/Twilio | Shared Redis store for OTP challenge state (currently in-memory per instance); geo/velocity anomaly detection for SMS OTP spend |
| **`/api/v1/citizen/*` (Profile, Family, Applications, DPDP)** | **A01: Broken Access Control** (IDOR across citizens, unauthorized data export or account deletion) | Medium | Critical | **High** | `JwtAuthGuard` + `RolesGuard('citizen')`; every query filters strictly by `citizenUserId === req.user.userId`; DTO validation (`class-validator`); `no-store` caching headers | SameSite/CSRF token defense-in-depth audit for cross-origin cookie-authenticated mutations; automated IDOR regression tests for every new citizen sub-resource |
| **`POST /citizen/documents` & `:documentId/stream` (Upload/Download)** | **A03 / A04 / A05: Malicious File Upload, Polyglot Payloads, Path Traversal, Stored XSS** | Medium | Critical | **High** | 2 MB size cap; magic-byte signature validation (`document-validation.util.ts`) for PDF/JPEG/PNG; randomized `crypto.randomBytes` S3 keys; private S3 bucket (`GridFS` fallback); `Content-Disposition: attachment` + `X-Content-Type-Options: nosniff`; `CircuitBreaker` with GridFS fallback | Asynchronous antivirus/malware scanning (e.g., ClamAV / S3 malware scan) on uploaded PDFs/images; PDF active-script/JavaScript sanitization |
| **`/citizen/verification/*` & `/webhooks/payment` (Webhooks & Payments)** | **A04 / A08: Insecure Design & Integrity Failures** (Forged payment confirmation, webhook replay, double-credit, UTR spoofing) | Medium | High | **High** | Constant-time `crypto.timingSafeEqual` HMAC-SHA256 verification on checkout & webhooks; `processedPaymentRefs` idempotency guard; cross-check Razorpay `/payments/:id` order match; Super Admin manual verification for UTRs; `CircuitBreaker` on Razorpay API | Enforce strict webhook timestamp replay window (`X-Razorpay-Event-Id` deduplication + max event age check); signed audit alert on repeated HMAC mismatches |
| **`/api/v1/admin/*` (Reviews & Document Streams)** | **A01: Broken Access Control** (Out-of-scope district/scheme access, deactivated admin retention) | Medium | High | **High** | `RolesGuard('admin')`; active status check; server-side District + Scheme scope filtering before returning applications or streaming documents | Per-document short-lived signed audit watermark on admin document downloads; anomaly alert on bulk admin document viewing |
| **`/api/v1/super-admin/*` (Governance & UTR Approval)** | **A01 / A09: Privilege Escalation & Insufficient Logging** | Low | Critical | **Medium** | `RolesGuard('super_admin')`; immutable `audit_logs` on status/assignment/settings/UTR mutations; strict role separation | Hardware/TOTP MFA for Super Admin accounts; dual-approval (maker-checker) for Super Admin account creation or UTR overrides |
| **`/api/v1/catalog/*`, `/hospitals/*`, `/contact`** | **A03 / A05 / A10: ReDoS / NoSQL Injection, XSS in HTML Fragment, SSRF** | Medium | Medium | **Medium** | `escapeRegex()` on all regex search inputs; `ValidationPipe` (`whitelist` + `forbidNonWhitelisted`); HTML-escaping (`escapeHtml`) in `/catalog/public-fragment`; Swagger `swaggerOptions` + Helmet headers; strict CORS origin allowlist; `PublicFragmentCacheService` coalescing | Disable/protect `/api/docs` Swagger UI in `production` env; strict `Content-Security-Policy` without `'unsafe-inline'` styles where feasible; automated DAST/dependency triage in CI |
| **External SDKs & Infra (Render, Vercel, Atlas, S3, MSG91, Razorpay)** | **A05 / A06 / A09: Vulnerable Components, Dependency Cascade, Misconfiguration** | Medium | High | **Medium** | Dependabot configured; `CircuitBreaker` with 8s `AbortSignal` timeouts & concurrency bulkheads (S3: 20, Razorpay: 25, MSG91: 25); Gzip/Brotli compression with binary guard; structured Pino logging with PII masking (`pii-masker.ts`) | Centralized log shipping/SIEM alerting on circuit-breaker OPEN events & 5xx spikes; automated secret rotation schedule |

---

## 4. Prioritized Remediation Backlog (Missing Mitigations)

1. **P0 — Shared OTP Challenge Store & OTP Spend Guard:** Move OTP challenge storage from process memory to Upstash Redis alongside `SharedRateLimitStore`, and add SMS-pumping velocity alerts.
2. **P0 — Super Admin MFA & Production Swagger Gate:** Require TOTP MFA for `super_admin` login and disable `/api/docs` when `NODE_ENV === 'production'`.
3. **P1 — Malware Scanning on Document Uploads:** Add ClamAV or cloud malware scanning hook before marking uploaded KYC documents `verified_ready`.
4. **P1 — Webhook Event Replay Deduplication:** Store `X-Razorpay-Event-Id` with TTL and reject stale webhook timestamps.
5. **P2 — Centralized SIEM Alerting:** Trigger alerts on `CircuitBreakerOpenError`, repeated `401` refresh reuse detections, and `403` scope violations.
