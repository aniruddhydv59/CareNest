# A. Swasth Bharat Yojna Backend Architecture Specification

## 1. Architectural Style

- **Modular Monolith** built on **NestJS + TypeScript**, backed by **MongoDB Atlas + Mongoose**.
- Global REST prefix: `/api/v1`.
- OpenAPI / Swagger documentation exposed at `/api/docs` (disabled or basic-auth gated in production if required by client).
- Strictly preserves all approved Swasth Bharat Yojna business rules, portal role isolation (`citizen`, `admin`, `super_admin`), and client-owned external integration boundaries (MSG91 OTP, Razorpay payments, hosting).

## 2. NestJS Folder Structure

```text
backend/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── config/
│   │   ├── env.validation.ts        # Zod/class-validator strict startup env schema
│   │   ├── database.config.ts
│   │   ├── auth.config.ts
│   │   └── storage.config.ts
│   ├── common/
│   │   ├── decorators/              # @CurrentUser(), @Roles(), @RequireScope()
│   │   ├── dto/                     # PaginationQueryDto, ApiResponseDto
│   │   ├── filters/                 # GlobalHttpExceptionFilter (sanitized errors)
│   │   ├── guards/                  # JwtAuthGuard, RolesGuard, AdminScopeGuard
│   │   ├── interceptors/            # RequestIdInterceptor, AuditContextInterceptor
│   │   ├── pipes/                   # Global ValidationPipe (whitelist, forbidNonWhitelisted)
│   │   └── utils/                   # PII masking, date/deadline math, crypto helpers
│   ├── infrastructure/
│   │   ├── database/                # Mongoose connection & health indicator
│   │   ├── logger/                  # Structured JSON logger (Pino) with PII redaction
│   │   ├── storage/                 # DocumentStoragePort (abstract private file storage)
│   │   └── integrations/
│   │       ├── otp/                 # OtpProviderPort (client-owned MSG91 contract)
│   │       └── payment/             # PaymentGatewayPort (client-owned Razorpay contract)
│   └── modules/
│       ├── health/                  # Liveness/readiness probes
│       ├── catalog/                 # InsurancePlans, HealthSchemes (owner_approved), FAQs, Legal
│       ├── contact/                 # Public contact inquiries
│       ├── hospitals/               # Verified hospitals, location hierarchy, preferred hospitals
│       ├── auth/                    # Citizen, Admin, SuperAdmin auth + session/refresh tokens
│       ├── citizens/                # Citizen profile & family members
│       ├── documents/               # Citizen document metadata & private file upload/download
│       ├── verification/            # Member Profile Verification workflow & 30-day window
│       ├── payments/                # Verification payment orders, receipts, webhook ingestion
│       ├── applications/            # Citizen scheme applications & Admin District+Scheme workflow
│       ├── admin/                   # Admin dashboard metrics & profile
│       ├── super-admin/             # Admin directory, District+Scheme assignments, platform settings
│       └── audit/                   # Immutable AuditLogService & query API
└── test/
```

## 3. Module Boundaries & Dependency Rules

- **No circular module dependencies**:
  - `audit` is global/shared-read for `auth`, `citizens`, `documents`, `verification`, `payments`, `applications`, `super-admin`.
  - `catalog` (`plans`, `schemes`, `hospitals`) is read-only for public routes and referenced by `applications` and `super-admin`.
  - `payments` emits verified domain events (or invokes a dedicated `VerificationPaymentHandler` interface) to `verification` only after server-side signature verification; `citizens` / `verification` never self-mark payments successful.
  - `admin` and `applications` enforce `AdminScopeGuard` (District + Scheme intersection) on every query and mutation.
- **Integration Ports**:
  - `OtpProviderPort`: Interface only in `infrastructure/integrations/otp/`. Client supplies the concrete MSG91 adapter/credentials.
  - `PaymentGatewayPort`: Interface only in `infrastructure/integrations/payment/`. Client supplies the concrete Razorpay adapter/credentials/webhook secret.

## 4. Configuration Strategy

- `@nestjs/config` with `env.validation.ts` failing fast on boot if required variables are missing or malformed:
  - `NODE_ENV`, `PORT`, `MONGODB_URI`, `CORS_ORIGINS`
  - `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_TTL`, `JWT_REFRESH_TTL`
  - `STORAGE_PROVIDER`, `STORAGE_BUCKET` (or GridFS config)
  - Client-owned optional/late-bound vars: `MSG91_*`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- Zero secrets hardcoded in source or committed to Git.

## 5. Error Handling & Logging Strategy

- **Standardized Error Envelope**:
  ```json
  {
    "statusCode": 403,
    "errorCode": "ADMIN_SCOPE_FORBIDDEN",
    "message": "Application is outside your assigned district and scheme scope.",
    "requestId": "req_01J...",
    "timestamp": "2026-11-27T12:00:00.000Z"
  }
  ```
- Stack traces, MongoDB driver internals, and Mongoose validation internals are **never** returned in production responses.
- **Logging**: Structured JSON logs with `requestId`, `actorRole`, `actorId`, `method`, `path`, `statusCode`, `latencyMs`. Strict redaction of `authorization`, `cookie`, `otp`, `mobileNumber` (masked), `email` (masked), `password`, and file buffers.
