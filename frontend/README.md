# CareNest Frontend

CareNest is an independent healthcare and insurance assistance platform frontend built with React, TypeScript, Vite, and Tailwind CSS. Fully integrated with live NestJS modular monolith REST API, MongoDB Atlas persistence, MSG91 real OTP dispatch, and Razorpay Member Verification workflows.

> **Production Integration Status:** This frontend connects dynamically with the live Render backend API (`https://carenest-backend-gh8f.onrender.com/api/v1`) in production and Vite proxy (`http://localhost:4000/api/v1`) during local development. All citizen registrations, OTP logins, profile edits, document management, and admin workflows persist in real-time to MongoDB.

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
