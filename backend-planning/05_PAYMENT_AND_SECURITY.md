# F. Payment Integration Boundary & G. Security Specification

## Part F — Payment Integration Boundary (₹50 Member Profile Verification)

### 1. Business Rules (Immutable)

- **Fee**: Exactly `₹50.00` (`50` INR, `currency: 'INR'`), one-time Member Profile Verification fee, strictly separate from insurance premiums.
- **30-Day Verification Window**: `deadlineAt = paidAt + 30 days` (`VERIFICATION_DEADLINE_DAYS = 30`), computed **exclusively on the server** and **only after** receiving a trusted, cryptographically verified payment success event.
- **Receipt Rule**: A receipt confirms payment of the ₹50 verification fee only — it does **not** guarantee insurance approval, policy issuance, or insurance card issuance.
- **Duplicate Attempt Prevention**: While `member_verifications.paymentStatus === 'payment_pending'` (or `'payment_successful'`), `POST /api/v1/citizen/verification/payment-orders` MUST reject with `409 Conflict` (`PAYMENT_ALREADY_PENDING` / `ALREADY_PAID`) and reuse/inspect the existing order rather than creating duplicate orders.
- **No Cancellation / Withdrawal**: No endpoints exist to cancel, refund, or withdraw a verification or application.

### 2. Client-Owned Razorpay Boundary

- **Developer scope**:
  - Implement `PaymentGatewayPort` interface, `payment_orders` persistence, `Idempotency-Key` enforcement, duplicate `payment_pending` lock, and `POST /api/v1/webhooks/payment` verification handler skeleton.
  - **No** client-controlled "mark payment successful" endpoint or fake webhook simulator in production code.
- **Client-owned responsibilities**:
  - Supplying live/sandbox Razorpay merchant account, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`.
  - Configuring Razorpay Dashboard webhook URL (`https://<api-host>/api/v1/webhooks/payment`) for `payment.captured` / `order.paid` / `payment.failed`.
  - Attaching the Razorpay Checkout modal SDK on the frontend when ready.

---

## Part G — Security Specification

1. **Input Validation**:
   - Global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`.
   - Strict schema validation on all params, queries, and bodies; reject unknown fields.
   - NoSQL injection mitigation: Mongoose strict schemas + strip `$`-prefixed keys / sanitize query objects (`express-mongo-sanitize` or custom pipe).
2. **Authentication**:
   - Argon2id password hashing for Admin/Super Admin.
   - Rotating refresh tokens stored as SHA-256 hashes; short-lived JWT access tokens.
3. **Authorization**:
   - Default-deny guards: `JwtAuthGuard` + `RolesGuard` + `AdminScopeGuard` (District + Scheme) + `ResourceOwnerGuard` (Citizen `userId === resource.citizenUserId`).
4. **Data Isolation**:
   - Every Citizen query filters by `req.user.id`.
   - Every Admin query filters by `{ district: { $in: scope.districtCodes }, schemeId: { $in: scope.schemeIds } }` at the database query layer (never post-filtered in memory).
5. **Rate Limiting**:
   - `@nestjs/throttler`: strict limits on `/auth/*` (e.g., 5–10 req/min/IP+mobile), `/contact` (5 req/min/IP), and standard limits on authenticated APIs.
6. **Secure File Handling**:
   - Enforce `<= 5 MB`, allowed extensions (`.pdf`, `.jpg`, `.jpeg`, `.png`), and **server-side magic-byte inspection** (reject renamed executables).
   - Store files outside webroot (private S3-compatible bucket or GridFS) with randomized UUID keys; serve previews only to authorized owner/scoped-Admin via short-lived signed URLs or authenticated stream with `Content-Disposition: attachment` / `X-Content-Type-Options: nosniff`.
7. **Audit Logging**:
   - Append-only `audit_logs` collection; no `PATCH`/`DELETE` routes exposed; records actor, role, entity, before/after state, and `requestId`.
8. **Secrets Management**:
   - Environment variables only (`@nestjs/config`); `.env` excluded in `.gitignore`; startup fails fast if `JWT_*` or `MONGODB_URI` is missing.
9. **Personal Data Protection**:
   - Mask mobile numbers and emails in logs; exclude `passwordHash`, `storageKey`, and `refreshTokenHash` via `select: false` and explicit response DTO serialization.
10. **API Security & Headers**:
    - `helmet()` security headers, strict `CORS_ORIGINS` allowlist (no wildcard `*` with credentials), request body size limits (`100kb` JSON, `6mb` multipart).
11. **Error Handling**:
    - `GlobalHttpExceptionFilter` returns generic error codes/messages in production without leaking stack traces or DB internals.
