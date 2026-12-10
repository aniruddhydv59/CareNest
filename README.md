# Swasth Bharat Yojna — Independent Healthcare & Insurance Assistance Platform

![Database MongoDB Atlas](https://img.shields.io/badge/Database-MongoDB%20Atlas-47A248?style=flat&logo=mongodb)
[![SMS Gateway MSG91](https://img.shields.io/badge/SMS-MSG91-blue?style=flat)](https://msg91.com)
[![Payments Razorpay](https://img.shields.io/badge/Payments-Razorpay-02042B?style=flat&logo=razorpay)](https://razorpay.com)
[![NestJS](https://img.shields.io/badge/Backend-NestJS%2011-E0234E?style=flat&logo=nestjs)](https://nestjs.com/)
[![React](https://img.shields.io/badge/Frontend-React%2019%20+%20Vite-61DAFB?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict%20Mode-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)

Swasth Bharat Yojna is a full-stack, bilingual (English / हिन्दी) healthcare assistance platform. It empowers citizens to complete verified member profiles, discover accredited hospitals, and prepare eligibility documentation for public health schemes and insurance assistance.

---

## 🚀 Live Deployment

| Component | Platform | Live URL |
| :--- | :--- | :--- |
| **Frontend Web App** | **Vercel** | [https://www.swasthbharatyojna.com/](https://www.swasthbharatyojna.com/) |
| **Backend REST API** | **Render** | [https://carenest-08bu.onrender.com](https://carenest-08bu.onrender.com) |
| **API Base URL** | **Render** | `https://carenest-08bu.onrender.com/api/v1` |
| **OpenAPI / Swagger** | **Render** | [https://carenest-08bu.onrender.com/api/docs](https://carenest-08bu.onrender.com/api/docs) |
| **Health Probe** | **Render** | [https://carenest-08bu.onrender.com/api/v1/health](https://carenest-08bu.onrender.com/api/v1/health) |

> Frontend (Vercel) calls the backend (Render) — set `VITE_API_BASE_URL=https://carenest-08bu.onrender.com/api/v1` in Vercel project environment variables, and `CORS_ORIGIN=https://swasthbharatyojna.com,https://www.swasthbharatyojna.com` on Render.

---

## 🌐 Local Development Endpoints

| Component | Platform | URL |
| :--- | :--- | :--- |
| **Frontend Web App** | **Vite Dev Server** | `http://localhost:5173` |
| **Backend REST API** | **NestJS** | `http://localhost:4000/api/v1` |
| **OpenAPI / Swagger** | **Swagger UI** | `http://localhost:4000/api/docs` |
| **Database Cluster** | **MongoDB** | Configured via `MONGODB_URI` |

---

## 🏗️ System Architecture & Tech Stack

```
Swasth Bharat Yojna Monorepo
├── frontend/             # React 19 + TypeScript + Vite + Tailwind CSS + React Router v7
├── backend/              # NestJS 11 Modular Monolith + Mongoose + Passport JWT + Argon2id
├── documentation/        # Product Specifications, Handoffs & Design System docs
└── backend-planning/     # API Schemas, ERDs, State Machines & Architecture specifications
```

### Core Technologies
- **Frontend SPA**: React 19, TypeScript (Strict), Vite, Tailwind CSS v4, Lucide Icons, Recharts, React Hook Form, Zod.
- **Backend API**: NestJS 11, TypeScript, Express, Mongoose ODM, Class-Validator, Pino Logger, Helmet, Throttler.
- **Authentication**: JWT Access Token (15m / 365d persistent) + SHA-256 Hashed Refresh Token Rotation with Replay Attack Detection.
- **Integrations**:
  - **MSG91 SendOTP / Widget**: Live Indian mobile SMS verification with 4-digit code.
  - **Razorpay**: Fixed ₹50 Member Verification checkout, HMAC-SHA256 signed webhook processing (`payment.captured`, `order.paid`).
  - **Document Inspection**: Magic-byte inspection for PDF/PNG/JPG (≤ 5MB).

---

## 🔒 14 Core Non-Negotiable Business Rules

1. **Independent Assistance Platform:** Clear disclosure that Swasth Bharat Yojna is not a government agency or insurance company.
2. **Fixed ₹50 Member Verification Fee:** Non-insurance verification assistance fee.
3. **Server-Derived 30-Day Window:** Verified window calculated strictly as `paidAt + 30 days`.
4. **Strict Household Relationships:** Family members restricted to `self`, `spouse`, `child`, `parent`.
5. **Verified Hospital Listings:** Displays only verified hospitals with clean status tags.
6. **Owner-Approved Schemes Only:** Only `owner_approved` schemes are displayed to citizens.
7. **Strict Role Isolation:** 3 distinct roles (`citizen`, `admin`, `super_admin`) with isolated authentication routes.
8. **Magic-Byte File Validation:** Server-side binary header inspection for ≤5MB PDF/JPG/PNG.
9. **Admin Scope Isolation:** District admins strictly restricted to assigned Districts and Schemes.
10. **State Machine Integrity:** Deterministic transitions for scheme applications.
11. **Bilingual Accessibility:** Complete English + Hindi support across public, citizen, and admin portals.
12. **PII Redaction & Security:** Sensitive citizen data redacted in audit logs.
13. **SPA Catch-All Routing:** Zero 404s on browser reloads on Vercel.
14. **Real Persistence:** Real-time synchronization directly with MongoDB Atlas (no in-memory mock state).

---

## ⚡ Quick Start Guide (Local Development)

### 1. Prerequisites
- **Node.js**: v20+ or v22 LTS (`node -v`)
- **npm**: v10+ (`npm -v`)
- **MongoDB**: MongoDB Atlas connection string or local MongoDB daemon

### 2. Clone Repository
```bash
git clone https://github.com/aniruddhydv59/CareNest.git
cd CareNest
```

### 3. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Fill in your `backend/.env` (see Environment Variables section below).

Seed initial database (Admin accounts, sample schemes, plans, and hospitals):
```bash
npm run seed
npm run start:dev
```
- API Base URL: `http://localhost:4000/api/v1`
- Swagger Docs: `http://localhost:4000/api/docs`
- Health Probe: `http://localhost:4000/api/v1/health`

### 4. Frontend Setup
In a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser. (Vite automatically proxies `/api` requests to backend at port 4000).

---

## 🔑 Default Seeded Demo Credentials

| Portal | URL Path | Identifier / Email | Password / Access |
| :--- | :--- | :--- | :--- |
| **Citizen Portal** | `/login` or `/auth/register` | Mobile Number (10-digit) | Live MSG91 4-digit SMS OTP |
| **District Admin** | `/admin/login` | `ADM-DL-01` | *Configured during seed script* |
| **Super Admin** | `/super-admin/login` | `superadmin@swasthbharatyojna.com` | *Configured during seed script* |

---

## ⚙️ Environment Variables Reference

> [!IMPORTANT]
> Never commit production secrets, private keys, or API tokens to version control. Set these values in your local `.env` or cloud deployment dashboard (Render / Vercel Environment Variables).

### Backend (`backend/.env`)
```env
# Application
NODE_ENV=production
PORT=4000
API_PREFIX=api/v1

# MongoDB Atlas Database
MONGODB_URI=mongodb+srv://<db_user>:<db_password>@<cluster-host>/carenest?retryWrites=true&w=majority
MONGODB_MAX_POOL_SIZE=10
MONGODB_SERVER_SELECTION_TIMEOUT_MS=5000

# CORS Allowed Origins
CORS_ORIGIN=http://localhost:5173

# JWT Secrets (Generate using: openssl rand -hex 32)
JWT_ACCESS_SECRET=your_secure_jwt_access_secret_min_32_chars
JWT_ACCESS_TTL=365d
JWT_REFRESH_SECRET=your_secure_jwt_refresh_secret_min_32_chars
JWT_REFRESH_TTL=365d

# Storage
STORAGE_PROVIDER=local
STORAGE_LOCAL_DIR=./uploads

# MSG91 SMS Gateway
MSG91_AUTH_KEY=your_msg91_auth_key
MSG91_OTP_TEMPLATE_ID=your_msg91_otp_widget_id

# Razorpay Payments & Webhook
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=your_razorpay_webhook_secret
```

### Frontend (`frontend/.env`)
```env
# In development, leave empty or /api/v1 to use Vite proxy.
# In production, set to your backend API URL:
VITE_API_BASE_URL=https://carenest-08bu.onrender.com/api/v1
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

---

## 🧪 Test Suites & Verification

```bash
# Run all 60 NestJS backend unit tests
npm --prefix backend run test

# TypeScript typecheck
npm --prefix backend run typecheck
npm --prefix frontend run typecheck

# Full production build test
npm --prefix frontend run build
npm --prefix backend run build
```

---

## 📄 License & Attribution

Designed and engineered for **Swasth Bharat Yojna Independent Health Assistance**. All rights reserved.
Developed strictly following privacy standards, government disclaimers, and data protection principles.
