# CareNest — Independent Healthcare & Insurance Assistance Platform

[![Frontend Deployed on Vercel](https://img.shields.io/badge/Frontend-Vercel-black?style=flat&logo=vercel)](https://carenest-teal.vercel.app/)
[![Backend Deployed on Render](https://img.shields.io/badge/Backend-Render-46E3B7?style=flat&logo=render)](https://carenest-backend-gh8f.onrender.com)
[![Database MongoDB Atlas](https://img.shields.io/badge/Database-MongoDB%20Atlas-47A248?style=flat&logo=mongodb)](https://www.mongodb.com/cloud/atlas)
[![SMS Gateway MSG91](https://img.shields.io/badge/SMS-MSG91-blue?style=flat)](https://msg91.com)
[![Payments Razorpay](https://img.shields.io/badge/Payments-Razorpay-02042B?style=flat&logo=razorpay)](https://razorpay.com)
[![NestJS](https://img.shields.io/badge/Backend-NestJS%2011-E0234E?style=flat&logo=nestjs)](https://nestjs.com/)
[![React](https://img.shields.io/badge/Frontend-React%2019%20+%20Vite-61DAFB?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict%20Mode-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)

CareNest is a full-stack, bilingual (English / हिन्दी) healthcare assistance platform. It empowers citizens to complete verified member profiles, discover accredited hospitals, and prepare eligibility documentation for public health schemes and insurance assistance.

---

## 🌐 Live Production Deployments

| Component | Platform | Live URL | Status |
| :--- | :--- | :--- | :--- |
| **Frontend Web App** | **Vercel** | [https://carenest-teal.vercel.app](https://carenest-teal.vercel.app) | `Live (200 OK)` |
| **Backend REST API** | **Render** | [https://carenest-backend-gh8f.onrender.com](https://carenest-backend-gh8f.onrender.com) | `Healthy` |
| **OpenAPI / Swagger** | **Render** | [https://carenest-backend-gh8f.onrender.com/api/docs](https://carenest-backend-gh8f.onrender.com/api/docs) | `Interactive` |
| **Database Cluster** | **MongoDB Atlas** | `Cluster1 (carenest)` | `Connected` |

---

## 🏗️ System Architecture & Tech Stack

```
CareNest Monorepo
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

1. **Independent Assistance Platform:** Clear disclosure that CareNest is not a government agency or insurance company.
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
git clone https://github.com/ajitkumarsaini02/CareNest.git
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
| **Citizen Portal** | `/login` or `/auth/register` | Mobile Number (e.g. `9876543210`) | Real MSG91 4-digit SMS OTP |
| **District Admin** | `/admin/login` | `ADM-DL-01` | `AdminPassword2026!` |
| **Super Admin** | `/super-admin/login` | `superadmin@carenest.invalid` | `SuperAdminPass2026!` |

---

## ⚙️ Environment Variables Reference

### Backend (`backend/.env`)
```env
# Application
NODE_ENV=production
PORT=4000
API_PREFIX=api/v1

# MongoDB Atlas Database
MONGODB_URI=mongodb+srv://<username>:<password>@cluster1.vks5ap2.mongodb.net/carenest?retryWrites=true&w=majority
MONGODB_MAX_POOL_SIZE=10
MONGODB_SERVER_SELECTION_TIMEOUT_MS=5000

# CORS Allowed Origins
CORS_ORIGIN=https://carenest-teal.vercel.app,http://localhost:5173,http://localhost:3000

# JWT Secrets
JWT_ACCESS_SECRET=9f82d1c5a7e34b901f4682c9e782a1d0f5e3b2c1a8d7e6f5a4b3c2d1e0f9a8b7
JWT_ACCESS_TTL=365d
JWT_REFRESH_SECRET=e7b4a1d0f5c2b3e8a9d6c7b4e1f0a2d3c5e8b9a1d4f7c2e0b5a8d9e6f3b2c1a0
JWT_REFRESH_TTL=365d

# Integrations
STORAGE_PROVIDER=local
STORAGE_LOCAL_DIR=./uploads
MSG91_AUTH_KEY=594469AcqTOg2fLmsy6b0aac94P1
MSG91_OTP_TEMPLATE_ID=366b426a6e41373330303433
RAZORPAY_KEY_ID=rzp_test_U5RkFSJw4iKDtI
RAZORPAY_KEY_SECRET=lFkZrKsltwrwLnirJHutw3nl
RAZORPAY_WEBHOOK_SECRET=carenest_secure_webhook_secret_2026
```

### Frontend (`frontend/.env`)
```env
# In development, leave empty or /api/v1 to use Vite proxy.
# In production on Vercel, set to:
VITE_API_BASE_URL=https://carenest-backend-gh8f.onrender.com/api/v1
VITE_RAZORPAY_KEY_ID=rzp_test_U5RkFSJw4iKDtI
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

Designed and engineered for **CareNest Independent Health Assistance**. All rights reserved.
Developed strictly following privacy standards, government disclaimers, and data protection principles.
