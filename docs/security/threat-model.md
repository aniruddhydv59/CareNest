# CareNest Threat Model (OWASP Top 10)

## 1. Protected Assets
- Citizen PII (Name, Mobile, Email, DOB, Address) & Family Member records (`citizens`, `family_members`).
- Private Identity/Address Documents (`Supabase Storage S3` / `GridFS`).
- Staff Credentials (`Argon2id` hashes), JWT Sessions (`sessions`), Payment & UTR records (`member_verifications`, `payment_orders`).
- DPDP Consent Audit Trail (`consent_logs`).

## 2. Entry Points & Mitigations
| Entry Point | Threats | Existing Mitigations |
|---|---|---|
| `/api/v1/auth/*` | Brute-force OTP/password, credential stuffing, session replay | Per-account 15-min lockout (5 failures), Argon2id, HttpOnly/signed JWTs, refresh token rotation + reuse detection, `@Throttle` rate limits |
| `/api/v1/citizen/*` | IDOR / cross-user access, malicious file upload | `JwtAuthGuard` + `RolesGuard('citizen')`, strict `citizenUserId === user.userId` checks, 2 MB limit + magic-byte file validation, `Cache-Control: private, no-store` |
| `/api/v1/admin/*` | Privilege escalation, out-of-scope data access | `RolesGuard('admin')`, server-side District + Scheme scope enforcement, `no-store` headers |
| `/api/v1/super-admin/*` | Unauthorized governance changes | `RolesGuard('super_admin')`, audit logging on all mutations |
| `/api/v1/citizen/verification/webhook` | Forged payment confirmation, replay/double-credit | Razorpay HMAC-SHA256 signature verification, `processedPaymentRefs` idempotency |
| Public SPA & APIs | XSS, Clickjacking, CORS abuse | Helmet security headers (`X-Frame-Options`, `nosniff`), strict CORS origin allowlist, Zod + class-validator input validation |
