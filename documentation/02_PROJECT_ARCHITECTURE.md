# 02 — Project Architecture

## 1. System Boundary & Frontend-Only Architecture

Swasth Bharat Yojna is structured as an isolated client-side workspace under `Swasth Bharat Yojna/` with two top-level directories:

- **`Swasth Bharat Yojna/documentation/`**: Authoritative 10-part specification suite (`01_PROJECT_OVERVIEW.md` through `10_FINAL_HANDOVER_CHECKLIST.md`).
- **`Swasth Bharat Yojna/frontend/`**: Standalone React + TypeScript single-page application (SPA) built with Vite and Tailwind CSS v4.

### Frontend-Only Simulation Boundary
Swasth Bharat Yojna executes **exclusively in the browser**:

- **No Backend or Persistence Server:** There are no backend APIs, database connections, live SMS/OTP gateways, payment processors, or insurer underwriting engines.
- **Explicit Simulation Metadata Layer:** All simulation notices and environment boundaries live in `src/data/simulationMetadata.ts` (`SIMULATION_CONFIG`), surfaced via `src/context/useSimulation.ts` (`SimulationContext`, `useSimulation`), `src/context/SimulationContext.tsx` (`SimulationProvider`), and `src/components/common/SimulationBanner.tsx` (`SimulationBanner`).
- **Domain Configuration:** Platform-level metadata (`APP_CONFIG`) is defined in `src/app/config/env.ts` and derives fixed verification rules (`MEMBER_VERIFICATION_FEE_INR = 50`, `VERIFICATION_DEADLINE_DAYS = 30`) from `@/constants`.

---

## 2. Technology Stack & Tooling Versions

### Runtime & Core Dependencies (`frontend/package.json`)
| Package | Declared Spec | Role |
|---|---|---|
| `react` / `react-dom` | `^19.3.1` | Component rendering and DOM runtime (`StrictMode`) |
| `react-router` | `^7.18.7` | Client routing via `createBrowserRouter` and `RouterProvider` |
| `lucide-react` | `^1.80.0` | Clinical UI iconography |
| `recharts` | `^3.11.1` | Responsive dashboard and analytics charts (Phases 3–6) |
| `react-hook-form` | `^7.92.0` | Performant client form state management (Phases 1–6) |
| `@hookform/resolvers` | `^7.0.9` | Connects Zod schemas to React Hook Form (`zodResolver`) |
| `zod` | `^4.6.7` | Declarative schema-based client-side validation |

### Development, Build & Quality Dependencies (`devDependencies`)
| Package | Declared Spec | Role |
|---|---|---|
| `vite` | `^8.3.8` | Dev server (port `5173`) and production bundler |
| `@vitejs/plugin-react` | `^6.3.0` | React Fast Refresh and JSX compilation |
| `tailwindcss` / `@tailwindcss/vite` | `^4.3.5` | Tailwind CSS v4 engine and first-party Vite plugin |
| `typescript` | `^5.9.3` | Strict static type checking |
| `@types/react` / `@types/react-dom` | `^19.3.1` / `^19.3.0` | React 19 type declarations |
| `@types/node` | `^22.20.6` | Node API types for `vite.config.ts` (`node:url`) |
| `eslint` / `@eslint/js` | `^10.15.0` / `^10.0.1` | Flat-config JavaScript/TypeScript linter |
| `typescript-eslint` | `^8.74.0` | TypeScript-aware ESLint parser and rules |
| `eslint-plugin-react-hooks` | `^7.1.1` | Enforces Rules of Hooks and compiler safety checks |
| `eslint-plugin-react-refresh` | `^0.5.8` | Enforces Vite HMR component-export boundaries |
| `globals` | `^17.14.0` | Browser and Node global definitions for ESLint |

### TypeScript, Vite & Tailwind CSS v4 Configuration
- **Project References (`tsconfig.json`):** Splits type checking between `tsconfig.app.json` (`src/`) and `tsconfig.node.json` (`vite.config.ts`).
- **Strict Compiler Options (`tsconfig.app.json`):** Enforces `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noFallthroughCasesInSwitch: true`, `noUncheckedIndexedAccess: true`, `noImplicitReturns: true`, `noUncheckedSideEffectImports: true`, `verbatimModuleSyntax: true`, and `forceConsistentCasingInFileNames: true`.
- **Vite Asset Types (`src/vite-env.d.ts`):** References `vite/client` so CSS side-effect imports (`import './styles/globals.css'`) pass `noUncheckedSideEffectImports`.
- **Tailwind CSS v4 Pipeline:** `vite.config.ts` registers `[react(), tailwindcss()]`. `src/styles/globals.css` loads `@import "tailwindcss";` followed by `@import "./tokens.css";`, where all design tokens are registered inside `@theme { ... }`. No legacy `tailwind.config.js` is used.

---

## 3. Directory Structure & Layer Responsibilities

```text
Swasth Bharat Yojna/
├── documentation/
│   ├── 01_PROJECT_OVERVIEW.md
│   ├── 02_PROJECT_ARCHITECTURE.md
│   ├── 03_COMPLETE_PAGE_INVENTORY.md
│   ├── 04_DESIGN_SYSTEM.md
│   ├── 05_FRONTEND_WORKFLOW.md
│   ├── 06_COMPONENT_ARCHITECTURE.md
│   ├── 07_RESPONSIVE_DESIGN_GUIDELINES.md
│   ├── 08_FRONTEND_VALIDATION_RULES.md
│   ├── 09_DEVELOPMENT_ROADMAP.md
│   └── 10_FINAL_HANDOVER_CHECKLIST.md
└── frontend/
    ├── index.html                        # SPA entry HTML with Swasth Bharat Yojna favicon & mount #root
    ├── package.json                      # Scripts, dependencies, devDependencies
    ├── eslint.config.js                  # ESLint flat config (browser src + node configs)
    ├── tsconfig.json                     # Solution-style TS project references
    ├── tsconfig.app.json                 # Strict browser TS config + @/* alias
    ├── tsconfig.node.json                # Strict Node TS config for vite.config.ts
    ├── vite.config.ts                    # Vite + @vitejs/plugin-react + @tailwindcss/vite
    ├── public/icons/carenest-favicon.svg # Brand SVG icon
    └── src/
        ├── main.tsx                      # React StrictMode mount + globals.css import
        ├── App.tsx                       # Root component rendering AppProviders
        ├── vite-env.d.ts                 # Vite client ambient types
        ├── app/
        │   ├── config/env.ts             # APP_CONFIG platform metadata
        │   ├── config/routes.ts          # Authoritative ROUTES registry (+ internal preview)
        │   ├── providers/AppProviders.tsx# ErrorBoundary -> SimulationProvider -> RouterProvider
        │   └── router/
        │       ├── router.tsx            # createBrowserRouter with 5 isolated layout groups
        │       ├── FoundationStatusView.tsx    # Technical foundation status view at "/"
        │       ├── DesignSystemShowcaseRoute.tsx # Lazy-loaded wrapper for "/__design-system"
        │       ├── DesignSystemShowcaseView.tsx# Internal Phase 1 UI preview at "/__design-system"
        │       └── RoutePlaceholderView.tsx    # Placeholder for unbuilt module routes
        ├── components/
        │   ├── common/SimulationBanner.tsx
        │   ├── feedback/                 # ErrorBoundary, Alert, Toast, Loading/Empty/Error/SuccessState
        │   ├── forms/                    # FormField, Input, Textarea, Select, Checkbox, Radio, Switch
        │   ├── layout/                   # Container, Stack, Grid, Section, Divider
        │   ├── ui/                       # Button, Badge, Card, Modal/Dialog, Dropdown, Tabs,
        │   │                             # Tooltip, Breadcrumb, Pagination, Avatar, Skeleton
        │   └── index.ts
        ├── constants/
        │   ├── businessRules.ts          # Fee, 30-day window, enums, PLATFORM_DISCLOSURES
        │   └── index.ts
        ├── context/
        │   ├── SimulationContext.tsx     # SimulationProvider component
        │   ├── useSimulation.ts          # SimulationContext & useSimulation hook
        │   └── index.ts
        ├── data/
        │   ├── simulationMetadata.ts     # SIMULATION_CONFIG & boundaries
        │   └── index.ts
        ├── features/                     # 9 domain manifests (public, legal, authentication,
        │   └── <domain>/index.ts         # citizen, insurance, schemes, hospitals, admin, super-admin)
        ├── hooks/
        │   ├── useDocumentTitle.ts
        │   ├── useEscapeKey.ts
        │   ├── useFocusTrap.ts
        │   ├── useOutsideClick.ts
        │   └── index.ts
        ├── layouts/                      # 5 isolated layout shells
        │   ├── PublicLayout.tsx
        │   ├── AuthLayout.tsx
        │   ├── CitizenLayout.tsx
        │   ├── AdminLayout.tsx
        │   ├── SuperAdminLayout.tsx
        │   └── index.ts
        ├── styles/
        │   ├── globals.css               # Tailwind v4 entry, base resets, motion timings, reduced-motion
        │   └── tokens.css                # @theme colors, typography scale, spacing, radii, shadows, containers
        ├── types/
        │   ├── common.ts                 # Shared domain types & FeatureModuleManifest
        │   └── index.ts
        └── utils/
            ├── cn.ts                     # Conditional className joiner
            ├── format.ts                 # formatInrCurrency & isValidIndianPinCode
            └── index.ts
```

> **Phase 1 UI Foundation Note:** Reusable primitives in `src/components/layout/`, `src/components/forms/`, `src/components/ui/`, and `src/components/feedback/` are implemented and reviewable at `/__design-system`, while product pages remain deferred to Phases 2–6.

---

## 4. Module Inventory to Feature Directory Mapping

`03_COMPLETE_PAGE_INVENTORY.md` defines **8 approved modules (A–H)** totaling **94 inventory entries** (**92 unique route paths**, as Hospital Search `/hospitals` and Hospital Details `/hospitals/:hospitalId` appear in both Module A and Module E). `src/features/index.ts` registers **9 domain manifests (`FEATURE_MODULES`)**:

| Feature Directory (`src/features/`) | Inventory Module(s) | Route Prefix | Layout Scope | Planned Phase |
|---|---|---|---|---|
| `public/` | Module A — Public Website (A1–A12) | `/` | `public` | Phase 2 |
| `legal/` | Module H — Legal & Information (H1–H6) | `/legal` | `public` | Phase 2 |
| `authentication/` | Module B — Citizen Authentication (B1–B6) | `/auth` | `auth` | Phase 3 |
| `citizen/` | Module C — Citizen Dashboard (C1–C22) | `/citizen` | `citizen` | Phase 3 & Phase 4 |
| `insurance/` | Plan Catalogue (A4–A6) & Policies/Cards/Claims (C14–C18) | `/plans` | `citizen` *(public catalogue at `/plans`)* | Phase 2 & Phase 4 |
| `schemes/` | Module D — Insurance & Scheme Applications (D1–D15) | `/citizen/applications` | `citizen` | Phase 4 |
| `hospitals/` | Module E — Hospital Finder (E1–E5 / A9–A10) | `/hospitals` | `public` *(citizen sub-routes in `/citizen/hospitals/*`)* | Phase 4 |
| `admin/` | Module F — Admin Portal (F1–F12) | `/admin` | `admin` | Phase 5 |
| `super-admin/` | Module G — Super Admin Portal (G1–G16) | `/super-admin` | `super_admin` | Phase 6 |

**Intentional Exclusion:** A standalone **Citizen Notifications** feature module is permanently excluded. Only essential **OTP**, **payment**, and **security** communications (`EssentialCommunicationType`) are permitted inline within their respective workflows.

---

## 5. Routing & Strictly Isolated Portal Architecture

`src/app/router/router.tsx` configures `createBrowserRouter` with **5 strictly isolated route groups and layout shells**:

| Route Group | Layout Shell (`src/layouts/`) | Scope & Isolation Guarantees |
|---|---|---|
| `/`, `/legal/*` | `PublicLayout` | Public informational site, hospital finder public view, and legal pages; non-government footer disclosures. |
| `/auth/*` | `AuthLayout` | Citizen mobile entry, simulated OTP verification, registration, and welcome flow. |
| `/citizen/*` | `CitizenLayout` | Citizen dashboard, family members (`self`, `spouse`, `child`, `parent`), ₹50 verification payment, scheme applications, conditional cards, preferred hospitals, and support tickets. |
| `/admin/*` | `AdminLayout` | Completely isolated Admin login (`/admin/login`) and review workspace strictly scoped to assigned **District + Scheme** combinations (`AdminAssignmentScope`). |
| `/super-admin/*` | `SuperAdminLayout` | Completely isolated Super Admin login (`/super-admin/login`) and governance workspace for admin assignments, scheme owner-approval gates, hospital verification, audit logs, and platform settings. |

- **Authoritative Route Registry:** `src/app/config/routes.ts` exports `ROUTES` covering all 8 module namespaces (plus `ROUTES.internal.designSystem` at `/__design-system` for Phase 1 UI review) so Phase 2–6 components never hardcode route strings.
- **Pre-Product Route Behaviour:** `/` renders `FoundationStatusView` (technical readiness diagnostic, explicitly not the Phase 2 homepage), `/__design-system` renders `DesignSystemShowcaseView` (internal UI foundation preview), while `/legal/*`, `/auth/*`, `/citizen/*`, `/admin/*`, `/super-admin/*`, and unmatched `*` paths render `RoutePlaceholderView`.

---

## 6. Provider Hierarchy & Client State Strategy

`src/main.tsx` mounts `App` inside `React.StrictMode` after loading `./styles/globals.css`. `src/App.tsx` delegates to `AppProviders` (`src/app/providers/AppProviders.tsx`), establishing this top-level runtime tree:

```text
<StrictMode>
  <App>
    <AppProviders>
      <ErrorBoundary>          (src/components/feedback/ErrorBoundary.tsx)
        <SimulationProvider>   (src/context/SimulationContext.tsx)
          <RouterProvider />   (src/app/router/router.tsx)
        </SimulationProvider>
      </ErrorBoundary>
    </AppProviders>
  </App>
</StrictMode>
```

- **Error Recovery:** `ErrorBoundary` catches rendering exceptions and provides an accessible `role="alert"` recovery fallback without leaking unhandled crashes.
- **Fast Refresh Separation:** `SimulationContext` and `useSimulation` live in `src/context/useSimulation.ts`, keeping `src/context/SimulationContext.tsx` component-export-only for `eslint-plugin-react-refresh`.
- **Phases 1–6 State Strategy:** Future form flows will use `react-hook-form` + `zod` (`@hookform/resolvers/zod`), and simulated workflow state will reside in typed client-side contexts/stores clearly labelled as simulations.

---

## 7. Path Aliasing & Import Boundary Rules

Both `tsconfig.app.json` and `vite.config.ts` map `@/*` to `./src/*`. All modules enforce strict unidirectional dependency rules (detailed in `06_COMPONENT_ARCHITECTURE.md`):

- **`types/` & `constants/` & `utils/`:** Pure shared contracts, business rules, and helper functions; no imports from `components/`, `layouts/`, `features/`, or `app/`.
- **`components/`:** May import from `@/types`, `@/constants`, `@/utils`, `@/hooks`, and `@/context`; must never import from `features/` or `app/`.
- **`layouts/`:** Independent structural shells per portal role; must never share navigation trees across `CitizenLayout`, `AdminLayout`, and `SuperAdminLayout`.
- **`features/`:** Domain modules may import from `@/components`, `@/types`, `@/constants`, `@/utils`, `@/hooks`, and `@/context`, and must never cross-import private internals between `citizen`, `admin`, and `super-admin`.

---

## 8. Core Domain Contracts & Business Rule Enforcement

All 14 non-negotiable business rules in `01_PROJECT_OVERVIEW.md` are encoded in code-level contracts during Phase 0:

- **`src/constants/businessRules.ts`:** Locks `MEMBER_VERIFICATION_FEE_INR = 50`, `VERIFICATION_DEADLINE_DAYS = 30`, `FAMILY_RELATIONSHIPS` (`['self', 'spouse', 'child', 'parent']`), `HOSPITAL_SEARCH_MODES` (`['location_hierarchy', 'pin_code', 'hospital_name']`), `ESSENTIAL_COMMUNICATION_TYPES` (`['otp', 'payment', 'security']`), and `PLATFORM_DISCLOSURES`.
- **`src/types/common.ts`:** Enforces literal union types (`PortalRole`, `LayoutScope`, `FamilyRelationship`, `HospitalSearchMode`, `HospitalVerificationStatus`, `SchemeApprovalStatus`, `MemberVerificationStatus`, `EssentialCommunicationType`, `FeatureModuleId`) and `AdminAssignmentScope` (`districtCode`, `districtName`, `schemeId`, `schemeCode`).
- **`src/utils/format.ts`:** Provides `formatInrCurrency` (`en-IN` `INR` formatting) and `isValidIndianPinCode` (`^[1-9][0-9]{5}$`).

---

## 9. Quality Gates & Verification Commands

Run all commands from `Swasth Bharat Yojna/frontend/`:

| Command | Purpose | Phase 0 Exit Gate |
|---|---|---|
| `npm run dev` | Starts Vite dev server on `http://localhost:5173` | Serves HTTP `200` cleanly |
| `npm run typecheck` | Runs `tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p tsconfig.node.json` | Exit code `0`, zero errors |
| `npm run lint` | Runs `eslint .` via `eslint.config.js` | Exit code `0`, zero errors/warnings |
| `npm run build` | Runs `npm run typecheck && vite build` | Exit code `0`, emits `dist/` bundle |
| `npm run preview` | Serves the built `dist/` bundle locally | Optional local bundle check |
| `npm run verify` | Runs `typecheck`, `lint`, and `build` sequentially | Exit code `0` across all checks |
