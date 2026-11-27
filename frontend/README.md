# CareNest Frontend

CareNest is an independent healthcare and insurance assistance platform frontend built with React, TypeScript, Vite, and Tailwind CSS.

> **Frontend-Only Simulation Notice:** This repository contains exclusively the client-side React application. No backend services, databases, live authentication, real OTP dispatch, real payment gateways, or live insurance underwriting/claims processing are implemented.

## Technology Stack

- **Framework:** React + TypeScript (strict configuration)
- **Build Tool:** Vite
- **Styling:** Tailwind CSS (`@tailwindcss/vite`)
- **Routing:** React Router (`createBrowserRouter`)
- **Icons:** Lucide React
- **Charts:** Recharts
- **Forms & Validation:** React Hook Form + Zod (`@hookform/resolvers`)

## Architecture Summary

- `src/app/` — Application configuration, route registry, router setup, and top-level providers
- `src/components/` — Reusable UI primitives, common helpers, form wrappers, and feedback components
- `src/features/` — Domain-oriented feature modules (`public`, `legal`, `authentication`, `citizen`, `insurance`, `schemes`, `hospitals`, `admin`, `super-admin`)
- `src/layouts/` — Strictly isolated layout shells (`PublicLayout`, `AuthLayout`, `CitizenLayout`, `AdminLayout`, `SuperAdminLayout`)
- `src/styles/` — Design tokens (`tokens.css`) and global CSS entry (`globals.css`)
- `src/types/`, `src/constants/`, `src/utils/`, `src/hooks/`, `src/data/`, `src/context/` — Shared domain types, business rules, utilities, hooks, simulation metadata, and React contexts

## Available Scripts

Run commands from `CareNest/frontend`:

```bash
npm run dev        # Start Vite development server
npm run typecheck  # Run strict TypeScript checking (app + node configs)
npm run lint       # Run ESLint across the frontend codebase
npm run build      # Typecheck and create production bundle in dist/
npm run preview    # Preview the production bundle locally
npm run verify     # Run typecheck, lint, and build sequentially
```

## Documentation

Complete architecture, page inventory, design system, workflow, validation, responsive, and handover documentation is available in [`../documentation/`](../documentation/01_PROJECT_OVERVIEW.md).
