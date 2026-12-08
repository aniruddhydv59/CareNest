# 06 — Component Architecture

## 1. Layered Component Hierarchy

Swasth Bharat Yojna organizes reusable UI components into clear responsibility tiers inside `src/components/` and `src/layouts/`, with domain-specific workflows kept inside `src/features/<domain>/`:

| Layer | Directory | Implemented Primitives (Phase 1) | Purpose |
|---|---|---|---|
| **Layout Primitives** | `src/components/layout/` | `Container`, `Stack`, `Grid`, `Section`, `Divider` | Mobile-first responsive structure, rhythm, and semantic landmarks |
| **UI Primitives** | `src/components/ui/` | `Button`, `Badge`, `Card` (+ `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`), `Modal` / `Dialog`, `Dropdown`, `Tabs` (`TabList`, `Tab`, `TabPanel`), `Tooltip`, `Breadcrumb`, `Pagination`, `Avatar`, `Skeleton`, `SkeletonText` | Stateless or locally interactive design-system building blocks |
| **Form Controls** | `src/components/forms/` | `FormField`, `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `RadioGroup`, `Switch` | Accessible RHF + Zod compatible inputs with WCAG 2.2 AA label/hint/error wiring |
| **Feedback & States** | `src/components/feedback/` | `ErrorBoundary`, `Alert`, `Toast`, `ToastViewport`, `LoadingState`, `EmptyState`, `ErrorState`, `SuccessState` | Standardized alert banners, presentation-only toasts, and required 5 UI states |
| **Common Shared** | `src/components/common/` | `SimulationBanner` | Cross-portal brand & simulation compliance disclosures |
| **Portal Layouts** | `src/layouts/` | `PublicLayout` (Phase 2 responsive header, mobile nav & compliance footer), `AuthLayout` (Phase 3.1 isolated Citizen Auth shell with EN/HI toggle), `CitizenLayout` (Phase 3.3 responsive sidebar/drawer Citizen Portal shell), `AdminLayout`, `SuperAdminLayout` | Strictly isolated structural shells per portal role |
| **Phase 2 Public & Legal** | `src/features/public/`, `src/features/legal/` | 10 Public Website pages (A1–A8, A11–A12), `LegalDocumentView` + 6 Legal pages (H1–H6), `LazyRoute` code-split wrappers | Informational browsing, plan comparison, owner-approved schemes, simulated contact form, and legal disclosures |
| **Phase 3.1–3.2 Citizen Auth** | `src/features/authentication/`, `src/context/` | `LanguageContext` / `LanguageProvider` (`en`/`hi`), `AUTH_COPY`, `authSimulation.ts`, `OtpDigitInput`, `CitizenLoginPage` (`/auth/login`), `OtpVerificationPage` (`/auth/verify-otp`), `CitizenRegistrationPage` (`/auth/register`), `RegistrationWelcomePage` (`/auth/welcome`) | Bilingual Citizen Login, simulated 6-digit OTP verification, 8-field Citizen Registration, and Demo Welcome flow |
| **Phase 3.3–3.7 Citizen Dashboard** | `src/features/citizen/`, `src/context/` | `CitizenSessionProvider`, `CITIZEN_COPY`, `PROFILE_FAMILY_COPY`, `CITIZEN_DOCUMENTS_COPY`, `CITIZEN_VERIFICATION_COPY`, `CITIZEN_SETTINGS_COPY`, Dashboard, Profile, Family CRUD, Local Documents, Verification + ₹50 Payment + Receipt, `AccountSettingsPage` (`/dashboard/settings`), `SessionExpiredPage` (`/auth/session-expired`) | Complete bilingual Citizen Core Dashboard with tab-scoped `sessionStorage` demo session status guard (`active` / `logged_out` / `expired`, zero PII persisted), logout/expiry cleanup, and object URL revocation |
| **Phase 4.1–4.5 Hospital Finder** | `src/features/hospitals/` | `hospitalModel.ts`, `mockHospitals.ts`, `hospitalValidation.ts`, `hospitalSearch.ts`, `hospitalDetails.ts`, `preferredHospitals.ts`, `usePreferredHospitals.ts`, `hospitalCopy.ts`, `HospitalCard`, `HospitalFinderPage` (`/hospitals`), `HospitalDetailsPage` (`/hospitals/:hospitalId`), `PreferredHospitalsPage` (`/hospitals/preferred`), plus 4 unit-test suites (`41` tests) | Strongly typed Hospital model (`real_verified` vs `demo_fixture`), empty genuine-verified public source vs non-verified `DEMO_HOSPITAL_FIXTURES`, pure search/filter/details/preferred utilities, session-scoped ID-only preferred storage cleared on logout/expiry, bilingual Search/Details/Preferred pages, and Phase 4.5 E2E/responsive/data-integrity validation complete |
| **Phase 5.1 Admin Foundation** | `src/context/`, `src/layouts/`, `src/features/admin/`, `src/features/super-admin/`, `src/data/` | `AdminSessionProvider`, `adminSessionUtils.ts`, `adminPortalCopy.ts`, `AdminLayout`, `SuperAdminLayout`, `AdminLoginPage` (`/admin/login`), `SuperAdminLoginPage` (`/super-admin/login`), `AdminAccessStateView`, `AdminReservedPageView`, `adminSessionUtils.test.ts` | Isolated Admin & Super Admin demo session/role guard system (`admin` / `super_admin` / `logged_out` / `expired`), separate responsive sidebar/drawer layouts, cross-role Access Denied & Session Expired states, EN/HI support, and reserved Phase 5.2–5.7 route shells |
| **Phase 5.2 Admin Dashboard** | `src/features/admin/data/`, `src/features/admin/pages/` | `adminDashboardModel.ts`, `mockAdminApplications.ts`, `adminDashboardMetrics.ts`, `adminDashboardCopy.ts`, `adminDashboardMetrics.test.ts`, `AdminDashboardPage` (`/admin/dashboard`) | Strictly District + Scheme scoped operational dashboard with reconciled KPI overview, Recharts bar chart + accessible status breakdown, read-only Additional Documents Required list, Workload Summary, Recent Activity log, EN/HI support, and empty/invalid-scope states |
| **Phase 5.3 Admin Applications** | `src/features/admin/data/`, `src/features/admin/pages/` | `adminApplicationsUtils.ts`, `adminApplicationsCopy.ts`, `adminApplicationsUtils.test.ts`, `AdminApplicationsPage` (`/admin/applications`), `AdminApplicationDetailsPage` (`/admin/applications/:applicationId`) | District + Scheme scoped assigned applications listing with Reference ID/name search, status/assigned-scheme/date-range filters, stable sorting, pagination, application details, chronological timeline, and local in-memory internal demo notes |
| **Phase 5.4 Document Review & Workflow** | `src/features/admin/data/`, `src/features/admin/components/` | `adminWorkflowUtils.ts`, `adminWorkflowCopy.ts`, `adminWorkflowUtils.test.ts`, `AdminDocumentReviewSection`, `AdminStatusWorkflowSection` | Scoped simulated document review (Accept / Correction Required with mandatory reason & duplicate prevention), simulated Additional Document Requests (no citizen messaging), controlled 6-status transition matrix with confirmation modals, and immutable per-application in-memory history |
| **Phase 5.5 Super Admin & Admin Mgmt** | `src/features/super-admin/` | `superAdminModel.ts`, `mockSuperAdminDirectory.ts`, `superAdminUtils.ts`, `superAdminCopy.ts`, `superAdminUtils.test.ts`, `SuperAdminDemoStoreProvider`, `SuperAdminDashboardPage` (`/super-admin/dashboard`), `SuperAdminDirectoryPage` (`/super-admin/admins`), `SuperAdminAdminDetailsPage` (`/super-admin/admins/:adminId`) | Platform-wide reconciled demo metrics + Recharts chart, fictional Admin directory search/filter/sort/pagination, read-only assignment summary, and temporary in-memory Active/Inactive demo status toggle consistent across Dashboard, List, and Details |
| **Phase 5.6 Assignment & Oversight** | `src/features/super-admin/` | `superAdminAssignmentModel.ts`, `superAdminAssignmentUtils.ts`, `superAdminAssignmentCopy.ts`, `superAdminAssignmentUtils.test.ts`, `AdminAssignmentManager`, `SuperAdminAssignmentsPage` (`/super-admin/assignments`) | Platform-wide District + Scheme assignment oversight, reconciled metrics & distributions, filterable responsibility matrix, Active-only District/Scheme add & confirmed removal, explicit overlap conflict detection & resolution without silent overwrites, and in-memory session-resetting state |
| **Phase 5.7 Audit, Settings & Profiles** | `src/features/super-admin/`, `src/features/admin/` | `superAdminGovernanceModel.ts`, `superAdminGovernanceUtils.ts`, `superAdminGovernanceCopy.ts`, `superAdminGovernanceUtils.test.ts`, `SuperAdminAuditLogsPage` (`/super-admin/audit-logs`), `SuperAdminSettingsPage` (`/super-admin/settings`), `SuperAdminProfilePage` (`/super-admin/profile`), `adminProfileUtils.ts`, `AdminDemoProfileProvider`, `AdminProfilePage` (`/admin/profile`) | Searchable/filterable/paginated demo audit logs (seeded + session-captured), validated in-memory platform settings with save/reset confirmations, and role-isolated Admin & Super Admin demo profiles resetting cleanly on logout/expiry |
| **Phase 5.8 Final Phase 5 Validation** | `src/features/admin/`, `src/features/super-admin/` | Full E2E, security, storage, 8-viewport responsive (`104/104` checks), EN/HI, and regression sign-off (`90/90` unit tests) | Validated all Phases 5.1–5.7 end-to-end, added semantic `<h1>` to Not Found fallback states on Admin Application Details & Super Admin Admin Details, confirmed zero console errors and zero production harness leakage |
| **Accessibility Hooks** | `src/hooks/` | `useDocumentTitle`, `useEscapeKey`, `useOutsideClick`, `useFocusTrap` | Shared keyboard dismissal, outside-click, and modal focus-trapping hooks |

### Internal Preview Route (`/__design-system`)
During Phase 1, `src/app/router/DesignSystemShowcaseView.tsx` renders an internal-only component showcase at `/__design-system` (`ROUTES.internal.designSystem`) inside `PublicLayout` so tokens, layout primitives, form controls (with lightweight client-side RHF + Zod validation preview), interactive widgets, and state components can be reviewed without implementing product pages.

---

## 2. Component API Conventions & Authoring Rules

1. **Strict Props Interfaces:** Every reusable component exports a named `readonly` props interface (e.g., `export interface ButtonProps`, `export interface ModalProps`). Form inputs extend native `ComponentPropsWithRef<...>` for seamless React 19 + React Hook Form `register()` compatibility.
2. **Named Exports & Fast Refresh Safety:** All components use explicit named exports. Context objects and pure helper functions live in separate `.ts` files (`tabsContext.ts`, `paginationUtils.ts`, `formFieldUtils.ts`, `feedbackStyles.ts`, `useSimulation.ts`) so `.tsx` component modules export only components and TypeScript types (`eslint-plugin-react-refresh`).
3. **Class Merging & Static Tailwind Mappings:** Use `cn()` from `@/utils`. Responsive grid/size variants use explicit static lookup maps (never dynamic Tailwind class concatenation) so Tailwind CSS v4 generates all styles reliably.
4. **No Duplicated Primitives:** Feature modules in Phases 2–6 must compose `src/components/layout/`, `src/components/ui/`, `src/components/forms/`, and `src/components/feedback/` primitives rather than redefining custom buttons, inputs, modals, or state panels.

---

## 3. Built-In Accessibility & Keyboard Requirements

- **Semantic Landmarks:** Layouts maintain `<header>`, `<nav>`, `<main tabIndex={-1}>`, and `<footer>` landmarks plus skip-to-content links. `Section` binds `aria-labelledby` automatically when `title` is present; `Breadcrumb` and `Pagination` render `<nav aria-label="...">` with `aria-current="page"`.
- **Label & Error Binding:** `FormField`, `Input`, `Textarea`, `Select`, `Checkbox`, and `RadioGroup` wire deterministic `<label htmlFor>`, `aria-invalid`, and `aria-describedby` linking `${id}-hint` and `role="alert"` `${id}-error` messages. `Switch` exposes `role="switch"` and `aria-checked`.
- **Focus & Keyboard Support:**
  - `Modal` / `Dialog` renders via `createPortal`, locks body scroll, traps `Tab`/`Shift+Tab` via `useFocusTrap`, closes on `Escape` (`useEscapeKey`), and restores focus to the triggering element on close.
  - `Dropdown` supports `ArrowDown`/`ArrowUp`/`Home`/`End`/`Enter`/`Space`/`Escape`/`Tab` WAI-ARIA menu navigation and returns focus to its trigger.
  - `Tabs` implements roving `tabIndex` with `ArrowLeft`/`ArrowRight`/`Home`/`End` and `hidden` panel preservation for valid `aria-controls` targets.
  - `Tooltip` opens on hover and focus, links via `aria-describedby`, and dismisses on `Escape` (WCAG 1.4.13).
- **Interactive Target Size:** Interactive controls enforce minimum `44px × 44px` (`min-h-11`, plus `min-w-11` for icon-only buttons).
- **Non-Color Status Coding:** `Badge`, `Alert`, `Toast`, `ErrorState`, `SuccessState`, and `Avatar` status indicators pair semantic colors with Lucide icons (`aria-hidden="true"`) or screen-reader labels.
- **Screen-Reader Isolation & Concise Naming:**
  - `Modal` / `Dialog` passes `isolateSelector: '#root'` to `useFocusTrap` so `#root` receives `aria-hidden="true"` and `inert = true` (captured after saving `previouslyFocused`, cleared before restoring focus on close).
  - `Tooltip` clones `aria-describedby` directly onto its interactive trigger element rather than wrapping `<span>`.
  - `FormField`, `Checkbox`, and `Radio` avoid redundant `sr-only` `"required"` text (relying on native `required` / `aria-required`) and separate concise labels (`aria-labelledby`) from helper descriptions (`aria-describedby`).
  - `Alert` defaults `warning` banners to `role="status"` (`live="polite"`), reserving `role="alert"` (`live="assertive"`) for `danger` and `ErrorState`.

---

## 4. Phase 1 Accessibility Validation Summary

- **Test Environment:** `Microsoft Windows 11 Home Single Language (10.0.26300, Build 26300)` · Google Chrome `157.0.8103.79` via `chrome-devtools-local` MCP against `http://localhost:5173/` and `http://localhost:5173/__design-system`.
- **PASS (Chrome Accessibility Tree, Keyboard & Reduced Motion):** Page titles/landmarks/headings (`h1 -> h2 -> h3`), `PublicLayout` decorative `"CN"` badge hidden, semantic list markup on `/`, concise form names & validation `role="alert"` wiring, `Tooltip` direct `aria-describedby`, `Modal` `#root` isolation + focus trap + `Escape` focus restoration, `Dropdown`/`Tabs`/`Switch`/`Pagination` keyboard controls, zero horizontal overflow across `320px–1920px`, `prefers-reduced-motion: reduce` emulation, zero console errors/warnings, and `npm run typecheck` / `npm run lint` (`--max-warnings=0`) / `npm run build` / `npm run verify` exiting `0`.
- **NOT TESTED — NVDA (`Windows`):** NVDA is not installed on the test workstation (`nvda.exe` absent in standard installation directories, `PATH`, running processes, and Windows Uninstall Registry).
- **NOT TESTED — VoiceOver (`macOS`):** Genuine macOS + Safari + VoiceOver environment is unavailable on this Windows host.
- **Remaining Limitation:** Live speech-output verification using real **NVDA + Chrome (Windows)** and **VoiceOver + Safari (macOS)** remains pending manual testing before final Phase 7 handover sign-off.

---

## 5. Import Boundary Rules

- `src/components/*` may import only from external packages (`react`, `react-dom`, `react-router`, `lucide-react`), `@/types`, `@/constants`, `@/utils`, `@/hooks`, `@/context`, and sibling modules within `src/components/*`. It must **never** import from `src/features/*` or `src/app/*`.
- `src/features/*` may import from `@/components`, `@/types`, `@/constants`, `@/utils`, `@/hooks`, and `@/context`, and must **never** cross-import private internals between `citizen`, `admin`, and `super-admin`.
- `src/layouts/*` must keep `CitizenLayout`, `AdminLayout`, and `SuperAdminLayout` completely independent without shared navigation menus.

---

## 6. Global Bilingual Architecture (`EN` / `हिन्दी`)

- **Single Source of Truth (`src/context/LanguageContext.tsx`):** Manages `language: 'en' | 'hi'`, persists preference in `localStorage` (`carenest-language`), syncs `document.documentElement.lang`, and exposes `useLanguage()` across all portals.
- **Global & Portal Switchers:** `PublicLayout` (desktop header + mobile drawer), `CitizenLayout`, `AdminLayout`, and `SuperAdminLayout` all provide `EN | हिन्दी` controls wired directly to `LanguageContext`.
- **Devanagari Typography (`src/styles/tokens.css`):** `--font-sans` includes `'Noto Sans Devanagari'` alongside `'Inter'` so Hindi headings, forms, tables, and legal pages render cleanly without clipping.
- **Public & Shared Translation Layers:**
  - `src/data/publicSiteCopy.ts` — bilingual copy for `PublicLayout`, `SimulationBanner`, `ErrorBoundary`, `RoutePlaceholderView` (404), `LegalDocumentView`, and standard platform disclosures.
  - `src/data/publicCatalogHi.ts` — Hindi localization helpers (`localizePlan`, `localizeScheme`, `localizeFaq`, `localizeLegalDocument`) and category label maps preserving underlying IDs/routes.
  - `src/features/public/data/publicPagesCopy.ts` — bilingual copy for all 10 Public pages (`Home`, `About`, `HowItWorks`, `Plans`, `PlanDetails`, `ComparePlans`, `Schemes`, `SchemeDetails`, `Contact`, `FAQs`).
