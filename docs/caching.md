# Swasth Bharat Yojna Caching Strategy

**Scope:** Swasth Bharat Yojna (`swasthbharatyojna.com`) — React/Vite SPA on Vercel CDN + NestJS Modular Monolith on Render (behind Cloudflare) + MongoDB Atlas + Supabase S3 + MSG91 + Razorpay.  
**Last Updated:** 2026-12-08

---

## Non-Negotiable Caching Rules

1. **No Shared CDN Caching for Authenticated Data:** Every response under `/api/v1/auth/*`, `/api/v1/citizen/*`, `/api/v1/admin/*`, and `/api/v1/super-admin/*` MUST send `Cache-Control: private, no-store` and `Pragma: no-cache` (enforced globally in `backend/src/main.ts`).
2. **Tenant / Scope Isolation in Keys:** Any server or Redis cache entry holding tenant- or user-scoped data MUST include `organization_id` (or `citizenUserId` / `adminScopeHash` in Swasth Bharat Yojna's portal model) as the leading key segment:
   `cache:v1:org:<organization_id>:<resource>:<variant>`
3. **Locale & Compression Variance:** Public caches that vary by language or encoding MUST include `locale` in the internal key and `Vary: Accept-Language, Accept-Encoding` on HTTP responses.

---

## Caching Matrix Across All 5 Candidates

| Candidate | Where Cached | TTL & HTTP Headers | Cache Key Format | Invalidation / Regeneration |
| :--- | :--- | :--- | :--- | :--- |
| **1. Static Assets** (`dist/assets/*.js`, `*.css`, icons) | Browser + Vercel Edge CDN | **1 year** (`public, max-age=31536000, immutable`) | Content-hashed filename (`HospitalCard-DlQOYRt3.js`) | Automatic on every Vite build/deploy (new content hash) |
| **2. Public Marketing Pages & HTML Fragments** (`index.html`, `/`, `/privacy`, `/delete-account`, `GET /catalog/public-fragment`) | Browser + Vercel/Cloudflare CDN + NestJS `PublicFragmentCacheService` (Redis when multi-instance) | `index.html`: `no-cache` / revalidated on deploy; `/catalog/public-fragment`: **5m** (`public, max-age=300, stale-while-revalidate=600`), Server TTL **5m** | `catalog:public-fragment:locale=<en\|hi>:variant=html` + `ETag` (`W/"<sha256>"`) | Scheduled background regeneration (`startScheduledRegeneration(60_000)`) + explicit `invalidateCatalogCache()` on plan/scheme updates; dynamic citizen session stays uncached in `#carenest-session-hole` |
| **3a. Public API Responses** (`GET /catalog/plans`, `GET /catalog/schemes`, `GET /hospitals`, `GET /hospitals/:id`) | Browser + Cloudflare CDN + NestJS `CatalogService` / `HospitalsService` | **3m–5m** (`public, max-age=180..300, stale-while-revalidate=300..600`); Server TTL **60s–300s** | `api:v1:public:<route>:locale=<en\|hi>:q=<normalized_query>` | TTL expiry + in-flight request coalescing (`plansInFlight`, `schemesInFlight`, `searchInFlight`) + `invalidateCatalogCache()` on admin/seed updates |
| **3b. Authenticated API Responses** (`/auth/*`, `/citizen/*`, `/admin/*`, `/super-admin/*`, `/citizen/documents/:id/stream`) | **None at CDN/Proxy**; optional short-lived React client state only during active session | **0s** (`Cache-Control: private, no-store`, `Pragma: no-cache`) | N/A at shared layers; cleared from client memory/storage on logout or 401 expiry | Immediate server read-after-write; optimistic UI updates reconcile or roll back on error |
| **4a. Expensive Public Queries** (`HospitalsService.getLocations()` 35k-hospital State→District→PIN aggregation) | NestJS Server (upgrade to Redis on multi-instance) | **5m** (`300s`), HTTP `public, max-age=300, stale-while-revalidate=600` | `hospitals:locations:v1` | In-flight coalescing (`locationsInFlight`) + TTL expiry + invalidate after hospital dataset import/seed |
| **4b. Expensive Tenant/Scoped Queries** (future Admin dashboard aggregates / org metrics) | NestJS Server / Redis (NEVER shared CDN) | **30s–60s** (`Cache-Control: private, no-store` to browser) | `cache:v1:org:<organization_id>:admin:<scope_hash>:dashboard` | Event-driven `invalidate('cache:v1:org:<organization_id>:...')` on application status change, document review, or assignment mutation |
| **5. Third-Party API Results** (MSG91 `isMsg91WidgetId`, Razorpay order status, Supabase S3 streams) | NestJS Server (`widgetIdCache`) / DB (`payment_orders`) | MSG91 widget metadata: **process/24h**; Razorpay payment status: persisted in MongoDB once captured (no stale cache for pending); S3 document streams: `private, no-store` | `thirdparty:msg91:widget:<candidateId>`; `thirdparty:razorpay:order:<orderId>` | MSG91 metadata invalidated on `MSG91_*` config change or restart; Razorpay stops polling once `status === 'successful'`; S3 streams never cached at shared CDN |

---

## Invalidation & Multi-Instance Upgrade Path

1. **Current Single-Instance Stage:** `PublicFragmentCacheService`, `CatalogService`, `HospitalsService`, and `widgetIdCache` run in-process with `inFlight` promise coalescing to prevent cache stampedes.
2. **Multi-Instance Stage (`>= 2` Render workers):** Back `PublicFragmentCacheService` and tenant query caches with the same **Upstash Redis / Redis** store used by `SharedRateLimitStore`, publishing key invalidations on write mutations (`updatePlan`, `updateScheme`, `updateApplicationStatus`, `updateAssignments`).
3. **Browser & Edge Alignment:** Because `GlobalHttpExceptionFilter` and `main.ts` set `Cache-Control: private, no-store` on all authenticated prefixes and `Vary: Accept-Language, Accept-Encoding` on public catalog endpoints, Cloudflare/Vercel edge layers cannot accidentally serve one user's data to another.
