# H. Development Phase Plan & Unresolved Decisions

## Part H — Phased Backend Implementation Plan

| Phase                                                                 | Scope                                                                                                                                                                              | Key Dependencies                | Acceptance Criteria                                                                                                                |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Phase 1: Core Skeleton & Security Baseline**                        | NestJS workspace, `config` env validation, MongoDB Atlas Mongoose setup, `helmet`, CORS, `ValidationPipe`, `GlobalHttpExceptionFilter`, Pino logger, `/api/v1/health`, `/api/docs` | MongoDB Atlas URI (dev/staging) | App boots cleanly; invalid env fails fast; `/api/v1/health` returns `200`; `npm run build` & `lint` pass                           |
| **Phase 2: Public Catalog & Hospitals**                               | `catalog` (`plans`, `schemes`, `contact`) and `hospitals` (`locations`, verified search, details), seed scripts for illustrative/verified data                                     | Phase 1                         | Public `/schemes` returns only `owner_approved`; `/hospitals` returns only `verified + real_verified`; unit/integration tests pass |
| **Phase 3: Auth & Role Guards**                                       | `users`, `sessions`, `JwtAuthGuard`, `RolesGuard`, `OtpProviderPort` interface, Admin & Super Admin login, refresh rotation, logout                                                | Phase 1                         | Cross-role access returns `403`; inactive Admin login rejected; refresh reuse revokes session                                      |
| **Phase 4: Citizen Profile, Family, Documents & Preferred Hospitals** | `citizen_profiles`, `family_members`, `citizen_documents` (magic-byte check + private storage), `preferred-hospitals`                                                              | Phase 2, Phase 3                | Owner isolation enforced (`403` on other citizen's ID); `<=5MB` PDF/JPG/PNG validated                                              |
| **Phase 5: Verification & Payment Boundary**                          | `member_verifications`, `payment_orders`, `PaymentGatewayPort`, duplicate `payment_pending` lock, signed webhook handler, 30-day window calculation, receipt endpoint              | Phase 4                         | Duplicate pending payment returns `409`; 30-day deadline computed only on verified webhook; no client-side "mark paid"             |
| **Phase 6: Admin Portal & Applications**                              | `applications`, `AdminScopeGuard` (District + Scheme), dashboard metrics, document review, additional doc requests, `ALLOWED_STATUS_TRANSITIONS`                                   | Phase 3, Phase 4                | Out-of-scope District or Scheme returns `403`; invalid status jump returns `409`; audit logs written                               |
| **Phase 7: Super Admin Governance & Audit**                           | `admin_assignments` (overlap detection + `confirmOverlap`), Admin active/inactive toggle, `platform_settings`, `audit_logs` query API                                              | Phase 6                         | Inactive Admin blocked from assignments & login; audit logs immutable; full E2E test suite passes                                  |

---

## Contradictions, Gaps & Unresolved Decisions (Require Client Approval)

1. **Citizen Auth Before MSG91 Integration (Gap)**:
   - Frontend `/auth/login` and `/auth/register` expect OTP flow (`/auth/verify-otp`), and `CitizenSessionContext` currently defaults to `'active'` on first visit in demo mode.
   - Since MSG91 is client-owned and fake OTP is prohibited, how should dev/staging Citizen authentication work during backend development (e.g., client-provided MSG91 sandbox vs. temporary dev-only password/OIDC adapter disabled in production)?
2. **Admin & Super Admin Production Credentials (Missing Decision)**:
   - Currently demo-only (`AdminLoginPage` / `SuperAdminLoginPage`). Confirm whether production Admin/Super Admin accounts will use `email + password + TOTP MFA` or an external SSO/OIDC provider, and how the initial Super Admin account is bootstrapped.
3. **Citizen Scheme Application Submission vs. Admin Application Review (Contradiction/Gap)**:
   - `AdminApplicationsPage` and `adminWorkflowUtils.ts` review District+Scheme-scoped `applications`, but Citizen-side scheme application routes (`/citizen/applications/*` in `routes.ts`) are **not** wired in `router.tsx` (Citizens currently have `MemberVerification` only).
   - Confirm whether Citizen Scheme Application endpoints should be built now or deferred until the Citizen application UI is wired.
4. **Unwired `routes.ts` Modules (Scope Confirmation)**:
   - `routes.ts` lists `/citizen/policies*`, `/citizen/insurance-cards`, `/citizen/claims*`, `/citizen/support*`, `/citizen/hospitals/request-addition`, `/admin/verifications*`, `/admin/support`, `/admin/settings`, and Super Admin `/admins/new`, `/schemes*`, `/hospitals*`, `/payments`, none of which are implemented in `router.tsx`.
   - Confirm that Backend Phases 1–7 should cover **only** routes implemented in `router.tsx` (plus `/super-admin/applications` if desired) and treat the rest as future phases.
5. **Private File Storage Target (Technical Decision)**:
   - Confirm whether Citizen uploaded documents (`<= 5 MB` PDF/JPG/PNG) should be stored in **MongoDB GridFS** (zero extra vendor) or an **S3-compatible private bucket** (e.g., AWS S3 / Cloudflare R2).
6. **Data Retention & Soft-Delete Policy (Compliance Decision)**:
   - Confirm retention periods for soft-deleted family members/documents, contact inquiries, and `audit_logs` (e.g., permanent retention vs. 7-year archive).
