# CareNest

Independent public health-assistance platform. Citizens manage profile, household, documents, hospital discovery, and one-time member verification; Admin and Super Admin portals handle scheme operations and platform governance. Bilingual (English / हिन्दी).

## Repository layout

```
CareNest/
├── frontend/            # React 19 + Vite SPA (TypeScript, react-router v7, Tailwind, shadcn-style)
├── backend/             # NestJS 11 modular monolith API (TypeScript, Mongoose/MongoDB)
├── backend-planning/    # Backend planning artifacts
├── documentation/       # Docs
├── render.yaml          # Render Blueprint for backend deployment
├── docker-compose.yml   # Local MongoDB + backend
└── package.json         # Monorepo root scripts (npm --prefix ...)
```

- **Frontend:** `frontend/` — app in `frontend/src`, `@/*` → `frontend/src/*`. See `frontend/README.md`.
- **Backend:** `backend/` — `src`, `@/*` → `backend/src/*`, `api/v1` global prefix. `backend/.env.example`.

## Prerequisites

- Node.js **22** (or LTS ≥ 20); npm. `node -v`.
- **MongoDB 7**. Local: `docker compose up -d mongodb`, or use **MongoDB Atlas**.
- Install per package: `npm ci` in `frontend/` and `backend/` (or root `npm install` where supported).

## Local development

```bash
# 1. infra (optional local MongoDB + backend)
docker compose up -d mongodb

# 2. backend
cp backend/.env.example backend/.env      # then fill real values; .env is git-ignored
npm --prefix backend run start:dev        # http://localhost:4000  (api/v1; docs /api/docs; health /api/v1/health)

# 3. frontend (separate terminal)
npm --prefix frontend run dev             # http://localhost:5173  (proxies /api -> backend:4000)
```

Root convenience scripts: `npm run start:backend`, `npm run start:frontend`, `npm run start:backend:prod`, `npm run build:frontend`, `npm run build:backend`, `npm run typecheck:backend`, `npm run test:backend`, `npm run seed:backend`, `npm run test:e2e`.

Frontend dev proxies `/api` → `http://localhost:4000`. In production the SPA calls the backend at `VITE_API_BASE_URL`.

## Environment

**Backend** (`backend/.env`, never commit; `.gitignore` `**/.env*`, `!**/.env.example`; see `backend/.env.example` + `render.yaml`):

- `NODE_ENV`, `PORT` (default 4000; platform may inject `PORT`), `API_PREFIX=api/v1`
- `MONGODB_URI` **(required)**, `MONGODB_MAX_POOL_SIZE`, `MONGODB_SERVER_SELECTION_TIMEOUT_MS`
- `CORS_ORIGIN` comma-separated allowlist (e.g. `https://YOUR-FRONTEND.vercel.app`; `*` allowed; requests with no `Origin` allowed); `app` trusts proxy `1`
- `JWT_ACCESS_SECRET` **(required, ≥32 chars)**, `JWT_ACCESS_TTL=15m`, `JWT_REFRESH_SECRET` **(required, ≥32 chars)**, `JWT_REFRESH_TTL=7d`
- `THROTTLE_TTL`, `THROTTLE_LIMIT`
- `STORAGE_PROVIDER=local|s3|gridfs`, `STORAGE_LOCAL_DIR` (local FS is not durable on Render; prefer `gridfs` or `s3`)
- `MSG91_AUTH_KEY`, `MSG91_OTP_TEMPLATE_ID` (citizen SMS OTP; otherwise dev OTP provider)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` (verification payment + signed webhook)
- Env is validated at boot; invalid config exits.

**Frontend** (`frontend/.env`, `frontend/.env.example`; `VITE_*` baked at build):

- `VITE_API_BASE_URL` (backend base incl. `/api/v1`, e.g. `https://YOUR-BACKEND.onrender.com/api/v1`; empty → same-origin `/api/v1`)
- `VITE_RAZORPAY_KEY_ID` (public; never the key secret)

**Secrets:** keep out of git; store in platform env. Rotate any secret that has been exposed.

## API

Base `http(s)://host/api/v1`. Success envelope `{ success: true, data, message? }`. Swagger at `/api/docs`. Health `GET /api/v1/health`. Global prefix `api/v1`. Citizen JWT (`Authorization: Bearer`, 15m access + rotating 7d refresh, reuse detection; `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`).

- **Citizen auth (mobile OTP):** `POST /api/v1/auth/citizen/otp/request` `{ mobileNumber, purpose: 'login'|'register' }` (10-digit Indian `[6-9]…`) → `{ challengeId, message, expiresInSeconds }`; `POST /api/v1/auth/citizen/otp/verify` `{ challengeId, otpCode }` (6-digit) → JWT pair + user. Used by Citizen Login and OTP verification.
- **Citizen:** `GET/PUT /citizen/profile` (+readiness), `GET/POST /citizen/family`, `GET/PUT/DELETE /citizen/family/:memberId`, `GET/POST /citizen/documents`, `GET/DELETE /citizen/documents/:documentId`, `GET /citizen/documents/:documentId/stream`, `GET /citizen/verification`, `POST /citizen/verification/payment-orders`, `GET /citizen/verification/receipt`, preferred hospitals `GET/POST/DELETE /citizen/hospitals/preferred`.
- **Public catalog / hospitals:** `GET /catalog/...` (plans, schemes, legal), `GET /hospitals`, `/hospitals/:id`, `/hospitals/search`, hierarchy, verified hospitals.
- **Admin (`role=admin`, district+scheme scope):** `/admin/profile`, `/admin/applications`, `/admin/dashboard`, document review + status workflow, `POST /auth/admin/login`.
- **Super Admin (`role=super_admin`):** `/super-admin/...`, `POST /auth/super-admin/login`.
- **Payments:** `POST /api/v1/webhooks/payment` (Razorpay, `X-Razorpay-Signature` HMAC-SHA256 `RAZORPAY_WEBHOOK_SECRET`; `payment.captured`/`order.paid` → `payment_successful`, 30-day verification window; ₹50 fixed).

## Scripts

**Frontend** (`npm --prefix frontend run …`): `dev`, `build` (`typecheck` + `vite build`), `typecheck`, `lint`, `test`, `verify`, `preview`.
**Backend** (`npm --prefix backend run …`): `start:dev`, `start`, `start:prod`, `build`, `typecheck`, `lint`, `test`, `test:e2e`, `test:cov`, `verify:e2e:live`, `seed`.

## Testing

- Frontend unit: `npm --prefix frontend test`. Backend unit: `npm --prefix backend test`. Full-project `npm run verify` in `frontend/` (`typecheck && lint && build`).
- Backend live E2E: `npm --prefix backend run verify:e2e:live` (root `npm run test:e2e`; needs a running backend + MongoDB). `backend run test:e2e` uses `backend/test/jest-e2e.json`, which is not currently present.

## Deploy

**Frontend → Vercel:** project root `frontend/`, framework Vite, build `npm run build`, output `dist`. `frontend/vercel.json` adds SPA rewrite `/(.*) → /index.html`. Env `VITE_API_BASE_URL=https://<backend>.onrender.com/api/v1`, `VITE_RAZORPAY_KEY_ID`. **Build-time** typecheck must pass.
**Backend → Render:** Blueprint `render.yaml` (`rootDir: backend`, `npm ci && npm run build`, `npm run start:prod`, health `/api/v1/health`, `NODE_ENV=production`, `PORT` injected). **MongoDB Atlas** `MONGODB_URI`. Set `CORS_ORIGIN=https://<frontend>.vercel.app`, `JWT_*`, `RAZORPAY_*`, `MSG91_*`, `STORAGE_PROVIDER=gridfs` (or `s3`). Add Razorpay webhook `https://<backend>.onrender.com/api/v1/webhooks/payment`. Update backend `CORS_ORIGIN` with the Vercel URL, redeploy. `backend/Dockerfile` available for container deploys; `docker-compose.yml` for local.
