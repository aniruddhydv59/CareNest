# Swasth Bharat Yojna Monitoring & Alerting Specification

**Scope:** Swasth Bharat Yojna (`swasthbharatyojna.com` on Vercel + `carenest-08bu.onrender.com` on Render + MongoDB Atlas + Supabase S3 + MSG91 + Razorpay).  
**Philosophy:** Alert **only** on conditions that require a human to act. Transient blips self-heal via retries, `CircuitBreaker`, and `stale-while-revalidate`.

---

## 1. Uptime & Synthetic Checks

Run every **60 seconds** from at least 2 external regions (e.g., Mumbai/Singapore + US/EU via BetterStack or UptimeRobot):

| Check Name | Target URL & Method | Expected Result | Max Latency |
| :--- | :--- | :--- | :---: |
| **Homepage** | `GET https://swasthbharatyojna.com/` | `200 OK`, HTML contains `#root` | `2,000 ms` |
| **Login Page** | `GET https://swasthbharatyojna.com/auth/login` | `200 OK`, SPA route loads cleanly | `2,000 ms` |
| **API Health (Readiness)** | `GET https://carenest-08bu.onrender.com/api/v1/health` | `200 OK`, `status: "ok"`, MongoDB `up` | `1,500 ms` |
| **API Liveness** | `GET https://carenest-08bu.onrender.com/api/v1/health/live` | `200 OK` (used by Render process check) | `500 ms` |
| **Core Workflow (Hospital Finder)** | `GET https://carenest-08bu.onrender.com/api/v1/hospitals?limit=10` | `200 OK`, `success: true`, `data.length > 0` | `2,000 ms` |
| **Core Workflow (Schemes Fragment)** | `GET https://carenest-08bu.onrender.com/api/v1/catalog/public-fragment?lang=en` | `200 OK`, contains `data-carenest-hole="citizen-session"` | `1,000 ms` |

---

## 2. Key Technical Metrics

Collected via structured Pino JSON logs (`requestId`, `statusCode`, `latencyMs`), MongoDB Atlas Metrics, and NestJS internal counters:

1. **HTTP Error Rate (`5xx` & `4xx` spikes):**
   - `5xx_rate = count(status >= 500) / total_requests` per 5-minute window.
   - Track `429` (`TOO_MANY_REQUESTS`) and `401` refresh-reuse detections separately for abuse/attack visibility.
2. **`p95` Latency per Endpoint Group:**
   - Public catalog & hospitals (`/catalog/*`, `/hospitals/*`): target `< 300 ms`
   - Auth & OTP (`/auth/*`): target `< 800 ms`
   - Citizen & Admin portal (`/citizen/*`, `/admin/*`): target `< 500 ms`
   - Document upload/stream (`/citizen/documents*`): target `< 2,500 ms`
   - Payment webhooks (`/webhooks/payment`): target `< 500 ms`
3. **Database Connections & Latency:**
   - MongoDB Atlas active connections vs. `MONGODB_MAX_POOL_SIZE` (`100` in `render.yaml`).
   - Slow query count (`> 200 ms`) and connection-pool wait queue depth.
4. **Background Jobs / Scheduled Tasks Depth & Failure Rate:**
   - Current single-instance stage: `PublicFragmentCacheService` scheduled regeneration failure rate (`scheduledRegenerations` vs errors) and MongoDB TTL purge lag on `sessions` / `erasure_retention_logs`.
   - Scaled BullMQ stage (when enabled): waiting queue depth, oldest job age, and dead-letter failure rate (`failed / processed`).
5. **External Dependency Health:**
   - `CircuitBreaker` state transitions (`CLOSED` → `OPEN` / `HALF_OPEN`) for `S3Storage`, `RazorpayGateway`, and `Msg91OtpGateway`.

---

## 3. Key Business Metrics

Queried hourly/daily from MongoDB collections (`users`, `consent_logs`, `payment_orders`, `applications`, `admin_assignments`):

- **Citizen Signups:** New `users` (`role: 'citizen'`) + `consent_logs` completion rate (`terms_of_service` + `privacy_policy` vs optional `marketing`).
- **Active Orgs / Operational Scopes:** Active District+Scheme scopes (`admin_assignments`) with >= 1 reviewed application or active citizen session in the last 7 days.
- **Successful Payments:** Count and INR total of `payment_orders` (`status: 'successful'`), broken down by `verifiedVia` (`checkout`, `webhook`, `gateway_poll`, `manual_utr`).
- **Failed Payments & Drop-offs:** Count and % of `payment_orders` in `failed` or stuck `pending` > 30 minutes.

---

## 4. Actionable Alert Rules

Every alert below maps directly to an owner and a runbook (`docs/runbooks/incident.md`, `docs/runbooks/rollback.md`, `docs/runbooks/breach-notification.md`). **No alert fires on single transient requests.**

| Alert | Condition & Threshold | Duration | Severity | Who Is Notified | Action Required |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **API or Homepage Down** | Health/Homepage synthetic check fails from `>= 2` regions | **2 min** | **SEV-1 (Critical)** | On-Call Engineer (Pager/SMS + `#carenest-oncall`) | Check Render/Vercel status, rollback last deploy (`docs/runbooks/rollback.md`) |
| **High 5xx Error Rate** | API `5xx` rate `> 2%` (min 20 requests) | **5 min** | **SEV-1 (Critical)** | On-Call Engineer (`#carenest-oncall`) | Inspect Pino logs by `requestId`, rollback or restart service |
| **Database Connection Saturation** | MongoDB connections `> 85%` of `MONGODB_MAX_POOL_SIZE` (`85/100`) OR Atlas ping fails | **3 min** | **SEV-1 (Critical)** | On-Call Engineer + DB Owner | Check slow queries, connection leaks, or upgrade Atlas tier |
| **Payment Verification Failure Spike** | Razorpay webhook `5xx` or checkout verification failure rate `> 5%` OR `RazorpayGateway` circuit `OPEN` | **5 min** | **SEV-2 (High)** | On-Call Engineer + Ops Lead | Check Razorpay status/webhook secret; rely on `gateway_poll` reconciliation |
| **OTP Gateway Degraded** | `Msg91OtpGateway` circuit `OPEN` OR OTP dispatch failure rate `> 10%` | **5 min** | **SEV-2 (High)** | On-Call Engineer | Verify MSG91 balance/DLT template/IP allowlist |
| **Storage Fallback Sustained** | `S3Storage` circuit `OPEN` (all uploads falling back to GridFS) | **10 min** | **SEV-2 (High)** | On-Call Engineer | Inspect Supabase S3 credentials/endpoint health |
| **Latency Degradation** | `p95` latency `> 1,500 ms` on core endpoints (`/hospitals`, `/citizen/*`, `/admin/*`) | **10 min** | **SEV-3 (Medium)** | Primary Engineer (Slack `#carenest-alerts`) | Profile slow queries, check Render CPU/memory & missing indexes |
| **Background Queue Backlog** | Scheduled refresh failing repeatedly (`3` consecutive failures) OR BullMQ failed rate `> 5%` / queue depth `> 500` | **10 min** | **SEV-3 (Medium)** | Primary Engineer (Slack `#carenest-alerts`) | Inspect worker logs and dead-letter payloads |
| **Suspected Abuse / Security Incident** | Repeated `401` refresh-token reuse detections (`> 10` in 5m) OR `403` admin scope probes | **5 min** | **SEV-1 / Security** | On-Call Engineer + Security Lead | Block offending IPs, rotate compromised secrets, follow `docs/runbooks/breach-notification.md` |
