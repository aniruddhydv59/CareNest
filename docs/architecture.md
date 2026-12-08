# Swasth Bharat Yojna Architecture Proposal

> **Source Basis:** `/docs/system-design.md` was not present in the repository, so this architecture is grounded in `backend-planning/01_BACKEND_ARCHITECTURE.md`, `documentation/02_PROJECT_ARCHITECTURE.md`, and the current Swasth Bharat Yojna codebase (`swasthbharatyojna.com`).

**Design Goals:** Solo/small-team maintainability, minimal ops burden, fast local & production debugging, and a **Modular Monolith** over distributed services.

---

## 1. Component Diagram

```mermaid
flowchart LR
  User["Citizen / Admin / Super Admin Browser"] -->|"HTTPS + Gzip/Brotli"| Vercel["Vercel CDN (React + Vite SPA)"]
  User -->|"HTTPS JSON + HttpOnly Cookies"| Render["Render Web Service (NestJS Modular Monolith)"]

  subgraph Monolith["NestJS Modular Monolith (backend/src)"]
    direction TB
    Middleware["Compression, Helmet, CORS, Request-Id, Rate Limiter"]
    Modules["Domain Modules: auth, catalog, hospitals, citizens, verification, applications, admin, super-admin, audit"]
    Resilience["CircuitBreaker + Timeouts + Bulkheads + PublicFragmentCache"]
    Jobs["In-Process Scheduled Tasks & Reconcilers"]
    Middleware --> Modules
    Modules --> Resilience
    Jobs --> Modules
  end

  Render --> Monolith
  Modules -->|"Mongoose Pool + Chunked BulkWrite"| Mongo["MongoDB Atlas (Primary DB + TTL Indexes)"]
  Modules -->|"CircuitBreaker + S3 SDK (GridFS Fallback)"| S3["Supabase Storage S3 (Private KYC Docs)"]
  Modules -->|"CircuitBreaker + 8s Timeout"| MSG91["MSG91 (SMS OTP)"]
  Modules -->|"CircuitBreaker + 8s Timeout"| Razorpay["Razorpay (Orders & Payment Lookup)"]
  Razorpay -->|"HMAC-SHA256 Webhook"| Render
```

---

## 2. Stack Choice per Layer (with Rejected Alternatives)

| Layer | Chosen Stack | Rejected Alternative | Why Rejected |
| :--- | :--- | :--- | :--- |
| **Frontend** | **React 19 + TypeScript (strict) + Vite + Tailwind CSS v4 + Zod** on Vercel | **Next.js (App Router SSR)** | Most Swasth Bharat Yojna value is behind authenticated citizen/admin portals; full SSR adds server hydration complexity, Edge/Node runtime split, and higher hosting ops for minimal SEO gain on a small team. |
| **Backend** | **NestJS Modular Monolith (TypeScript + Express)** on Render | **Microservices or Serverless Lambdas** | Microservices multiply deployment pipelines, network failure modes, and distributed debugging overhead. Serverless cold starts + connection-pool exhaustion with MongoDB hurt predictable latency. |
| **Database** | **MongoDB Atlas (`carenest`) + Mongoose** | **Self-hosted PostgreSQL or DynamoDB** | Self-hosted Postgres increases backup/failover ops; DynamoDB's single-table access patterns slow down rapid schema iteration across applications, hospitals, and DPDP consent logs. |
| **File Storage** | **Supabase Storage S3 (`ap-southeast-1`)** with GridFS fallback | **Local Disk Only or Custom MinIO** | Render's local disk is ephemeral across deploys; running self-hosted MinIO adds storage ops burden for a solo/small team. |
| **Auth** | **MSG91 OTP (Citizens) + Argon2id + JWT `HttpOnly` Cookies (Staff)** | **Auth0 / Firebase Auth** | Per-MAU pricing and vendor lock-in for Indian mobile OTP flows; custom JWT + Argon2id keeps DPDP data residency and role-isolation rules transparent in one codebase. |
| **Payments** | **Razorpay Checkout + HMAC Webhooks** | **Stripe** | Swasth Bharat Yojna serves Indian citizens paying ₹50 in INR via UPI/cards/netbanking; Razorpay provides native UPI and lower domestic friction. |

---

## 3. Repository Folder Structure

```text
Swasth Bharat Yojna/
├── docs/
│   ├── architecture.md              # This modular-monolith architecture spec
│   ├── security/threat-model.md     # OWASP Top 10 threat model
│   └── runbooks/                    # Incident, backup, rollback, breach SOPs
├── frontend/
│   ├── src/
│   │   ├── app/                     # Router, lazy routes, providers
│   │   ├── components/              # Design system (Button, Input, Table, Modal, Toast, etc.)
│   │   ├── features/                # Domain UIs (authentication, citizen, hospitals, admin, super-admin, design, legal)
│   │   ├── services/api/            # Typed fetch client + auto token refresh
│   │   ├── styles/tokens.css        # Light + Dark CSS design tokens
│   │   └── utils/                   # Formatting, optimisticMutation helper
├── backend/
│   ├── src/
│   │   ├── main.ts                  # Helmet, CORS, Compression, Swagger, keep-alive timeouts
│   │   ├── config/                  # Zod env validation & typed configs
│   │   ├── common/                  # Guards (JwtAuthGuard, RolesGuard), decorators, filters, PII masker
│   │   ├── infrastructure/          # BulkWrite utils, CircuitBreaker, PublicFragmentCache, S3/GridFS, MSG91, Razorpay
│   │   └── modules/                 # auth, catalog, hospitals, citizens, verification, applications, super-admin, audit, health
│   └── test/                        # Jest unit & e2e suites
└── .github/workflows/ci.yml         # Frontend & backend build/lint/test CI
```

---

## 4. Where Background Jobs Run and How

At our current single-instance modular-monolith stage, **we avoid running a separate Redis + BullMQ worker fleet**:

1. **In-Process Scheduled Timers (`setInterval` with `.unref()` / Nest Lifecycle):**
   - `PublicFragmentCacheService.startScheduledRegeneration(60_000)` refreshes due cached HTML catalog fragments in the background inside the Render Node process without blocking user requests.
2. **Database-Native TTL Cleanup:**
   - MongoDB TTL indexes automatically purge expired sessions and 1-year `erasure_retention_logs` with zero worker code.
3. **Request-Time / Webhook Reconciliation:**
   - Payment verification reconciles lazily on `GET /citizen/verification` (`fetchOrderPaymentStatus` fallback) in addition to Razorpay webhooks, removing the need for a polling cron queue.
4. **Upgrade Trigger:** Only introduce **Redis + BullMQ** when horizontally scaling to `>= 2` backend instances or adding heavy async jobs (e.g., ClamAV PDF malware scanning, bulk 35k hospital CSV imports).

---

## 5. Third-Party Services & Cost at Current Scale

| Service | Purpose | Estimated Monthly Cost (Early / Year-1 Scale) |
| :--- | :--- | :--- |
| **Vercel** | Frontend SPA CDN hosting + preview deploys | **\$0** (Hobby) to **\$20/mo** (Pro) |
| **Render** | NestJS Modular Monolith API web service (`singapore`) | **\$7/mo** (Starter) to **\$25/mo** (Standard) |
| **MongoDB Atlas** | Primary database + automated backups | **\$0** (M0 shared) to **\$57/mo** (M10 dedicated) |
| **Supabase Storage (S3)** | Private KYC document storage | **\$0** (Free up to 1 GB) to **\$25/mo** (Pro) |
| **MSG91** | Indian SMS OTP delivery | Pay-as-you-go (**~₹0.15–₹0.25 / OTP**; e.g., ~₹1,500–₹2,500 for 10k OTPs) |
| **Razorpay** | ₹50 verification fee checkout & webhooks | **\$0/mo** fixed; **~2% + GST** per transaction (~₹1.18 per ₹50 payment) |
| **GitHub Actions** | CI build/lint/test + Dependabot | **\$0/mo** (free tier minutes) |

**Total fixed infra baseline:** **~\$7–\$127/month** depending on free vs. dedicated database/CDN tiers, plus usage-based SMS & payment fees.

---

## 6. The 3 Riskiest Decisions in This Architecture

1. **Single-Process In-Memory State (OTP Challenges, Throttler, Fragment Cache):**
   - *Risk:* Scaling Render to 2+ instances breaks OTP verification and rate-limit consistency across workers.
   - *Mitigation:* Keep Render at 1 vertical instance while small; move OTP/rate-limit/cache keys to a single managed Redis instance as the first horizontal-scaling step.
2. **External Dependency Degradation (MSG91 / Razorpay / Supabase S3):**
   - *Risk:* Hanging upstream HTTP/S3 calls can exhaust Node sockets and stall unrelated Citizen/Admin endpoints.
   - *Mitigation:* Every external adapter is wrapped in `CircuitBreaker` (`8s` `AbortSignal` timeouts, `20–25` concurrency bulkheads, `GridFS` fallback on S3 upload degradation, and `503` fast-fail when open).
3. **Lack of Malware Scanning on Uploaded KYC Documents + Dual Token Storage:**
   - *Risk:* While magic-byte validation (`PDF`/`JPEG`/`PNG`) and `Content-Disposition: attachment` block MIME spoofing, malicious PDFs could still target admin browsers, and `localStorage` tokens increase XSS impact.
   - *Mitigation:* Add async malware scanning via BullMQ when scaling documents, disable Swagger in production, and migrate clients strictly to `HttpOnly` cookie sessions.
