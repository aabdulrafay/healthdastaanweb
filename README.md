# HealthDastaan Web Client

[![Build](https://github.com/aabdulrafay/healthdastaanweb/actions/workflows/production-build.yml/badge.svg)](https://github.com/aabdulrafay/healthdastaanweb/actions/workflows/production-build.yml)
[![Tests](https://github.com/aabdulrafay/healthdastaanweb/actions/workflows/unit-tests.yml/badge.svg)](https://github.com/aabdulrafay/healthdastaanweb/actions/workflows/unit-tests.yml)
[![Typecheck](https://github.com/aabdulrafay/healthdastaanweb/actions/workflows/typecheck.yml/badge.svg)](https://github.com/aabdulrafay/healthdastaanweb/actions/workflows/typecheck.yml)
[![Lint](https://github.com/aabdulrafay/healthdastaanweb/actions/workflows/lint.yml/badge.svg)](https://github.com/aabdulrafay/healthdastaanweb/actions/workflows/lint.yml)
[![Node.js LTS](https://img.shields.io/badge/node-22%20LTS-brightgreen.svg)](https://nodejs.org/)
[![Next.js 15](https://img.shields.io/badge/Next.js-App%20Router-black.svg)](https://nextjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

HealthDastaan is an open-source, federated **Personal Health Record (PHR)** platform with an integrated mental-health telemetry module.

This repository contains the **single Next.js web application** that hosts two live role-based portals on one domain:

- **Clinicians & Specialists**: `/doctor`
- **Healthcare Organizations & Clinics**: `/org`

> [!IMPORTANT]
> **Single Source of Truth**: The NestJS backend (API at `/v1`, production host `api.healthdastaan.com`) is the sole cryptographic authority. Any browser UI hiding of menus or route redirects is for user convenience only; the backend verifies identity, cryptographic tokens, role privileges, and patient consent contracts on **every single request**.

---

## 🗺️ Route Map

| Path            | Purpose                                                                      | Access Control                      |
| :-------------- | :--------------------------------------------------------------------------- | :---------------------------------- |
| `/`             | Branded public landing page with CTAs and portal links                       | Public                              |
| `/login`        | Authentication form shell with client validation (`react-hook-form` + `zod`) | Public (with dev mock quick-switch) |
| `/doctor`       | Clinician workspace (patient records, consent checks, mental-health charts)  | Live backend role: `doctor`         |
| `/org`          | Clinic/hospital admin (staff management, FHIR interoperability nodes)        | Live backend role: `org`            |
| `/unauthorized` | 403 access restricted page with role guidance                                | Public                              |
| `/*` (404)      | Custom not-found error page                                                  | Public                              |

---

## 📁 Folder Structure

```
healthdastaanweb/
├── .github/workflows/         # Modular CI pipelines (format, lint, typecheck, tests, build, docker, e2e)
├── docs/
│   ├── DECISIONS.md           # Architectural decision records (ADRs)
│   └── DEPLOYMENT.md          # Nginx, SSL, staging, and deployment guide
├── e2e/
│   └── smoke.spec.ts          # Playwright end-to-end smoke tests
├── messages/                  # Externalized next-intl localization catalogs
│   ├── en.json                # English (default, LTR)
│   └── ur.json                # Urdu (RTL layout)
├── src/
│   ├── app/                   # Next.js App Router root & routes
│   │   ├── admin/             # Platform admin layout & dashboard
│   │   ├── doctor/            # Clinician layout & dashboard
│   │   ├── org/               # Hospital/Clinic admin layout & dashboard
│   │   ├── login/             # Login shell page
│   │   ├── unauthorized/      # 403 unauthorized page
│   │   ├── layout.tsx         # Root layout with dynamic <html dir="rtl|ltr">
│   │   ├── not-found.tsx      # 404 handler
│   │   └── page.tsx           # Branded landing page
│   ├── components/
│   │   ├── forms/             # Form helper re-exports
│   │   ├── layout/            # PortalLayout, Sidebar, Header, LanguageSwitcher
│   │   └── ui/                # Shared UI primitives (Button, Input, Card, Badge, Alert)
│   ├── features/
│   │   ├── admin/             # Admin domain types & stubs
│   │   ├── auth/              # Auth schemas, service stub, and LoginForm
│   │   ├── doctor/            # Doctor domain types & stubs
│   │   └── org/               # Org domain types & stubs
│   ├── i18n/
│   │   └── request.ts         # next-intl server request loader
│   ├── lib/
│   │   ├── api-client.ts      # Typed fetch wrapper with ApiError normalization & X-Request-Id
│   │   ├── config.ts          # Validated Zod environment access & URL resolver
│   │   ├── role-guard.ts      # Server-side layout role assertion helper
│   │   └── utils.ts           # Classnames merger (clsx + tailwind-merge)
│   ├── types/                 # Central TypeScript interfaces & backend error contracts
│   └── middleware.ts          # Edge role-guard stub for portal routes
├── .env.example               # Template environment configuration
├── .nvmrc                     # Pinned Node.js 22 LTS
├── Dockerfile                 # Multi-stage standalone production build
├── docker-compose.yml         # Port 3001:3000 on external 'healthdastaan-net' network
├── docker-compose.dev.yml     # Development override with bind mounts and hot reload
├── vercel.json                # Vercel deployment configuration & security headers
└── Makefile                   # Developer convenience CLI commands
```

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` before running:

```bash
cp .env.example .env
```

| Variable                     | Description                                                | Default (Local)                                                 | Production                      |
| :--------------------------- | :--------------------------------------------------------- | :-------------------------------------------------------------- | :------------------------------ |
| `NEXT_PUBLIC_API_BASE_URL`   | Browser-facing NestJS API address                          | `http://localhost:3000`                                         | `https://api.healthdastaan.com` |
| `INTERNAL_API_BASE_URL`      | Server-to-server internal API address inside Docker bridge | `http://localhost:3000` (or `http://backend:3000` in container) | `http://backend:3000`           |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | Default language (`en` or `ur`)                            | `en`                                                            | `en`                            |
| `NODE_ENV`                   | Environment mode                                           | `development`                                                   | `production`                    |

### Understanding the Dual-URL System

- **`NEXT_PUBLIC_API_BASE_URL`**: Used by JavaScript executing **in the user's browser**. The browser cannot access Docker container names like `http://backend:3000`. Therefore, it connects to the host-mapped address (`http://localhost:3000` in development or `https://api.healthdastaan.com` in production).
- **`INTERNAL_API_BASE_URL`**: Used by **Next.js Server Components, Route Handlers, and SSR** executing inside the Docker container. This communicates over Docker's internal DNS bridge directly to `http://backend:3000`.

---

## 🚀 Running Locally (npm)

### Prerequisites

- Node.js 22 LTS (`nvm use` reads `.nvmrc`)
- npm 10+

### Steps

```bash
# 1. Install dependencies
npm ci

# 2. Run development server (http://localhost:3000)
npm run dev

# 3. Typecheck and run tests
npm run typecheck
npm run test
```

---

## 🐳 Running with Docker

### 1. Ensure the Shared Docker Network Exists

The web application connects to the backend container over an external Docker bridge named `healthdastaan-net`. If the backend repository has not created it yet, create it manually:

```bash
docker network create healthdastaan-net
```

### 2. Start the Production Container

```bash
# Builds standalone multi-stage image and serves on http://localhost:3001
npm run docker:up
# Or: docker compose up --build -d
```

Visit **http://localhost:3001** to view the application.

To stop:

```bash
npm run docker:down
# Or: docker compose down
```

### 3. Start Development Container with Hot Reloading

```bash
npm run docker:dev
# Or: docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

---

## ⚡ Deploying on Vercel

HealthDastaan Web is configured for native deployment on [Vercel](https://vercel.com).

1. Import the repository in your Vercel Dashboard.
2. The included `vercel.json` automatically detects the Next.js framework and configures production HTTP security headers.
3. In **Project Settings -> Environment Variables**, configure:
   - `NEXT_PUBLIC_API_BASE_URL`: `https://api.healthdastaan.com` (or your staging API URL)
   - `INTERNAL_API_BASE_URL`: `https://api.healthdastaan.com`
   - `NEXT_PUBLIC_DEFAULT_LOCALE`: `en`
4. Click **Deploy**. Vercel compiles serverless edge/lambda routes and global CDN caching automatically.

---

## 🔒 Live Authentication

1. Open `/login` and sign in with an account registered by the backend.
2. The backend response determines whether the account enters the Doctor or Organization portal.
3. Unauthenticated users are redirected away from protected routes by `middleware.ts` and the server-side layout assertion.
4. Click **Sign Out** in the sidebar to end the current session.

---

## 🌐 Internationalization & RTL

The web app is localized with `next-intl`:

- English (`en`): default, LTR.
- Urdu (`ur`): RTL layout (`<html dir="rtl">`).
- Toggle between English and Urdu using the **Language Switcher** in the top navigation bar.
- All strings are stored in `messages/en.json` and `messages/ur.json`. Components never hardcode UI text.

---

## ➕ How to Add a New Page to a Portal

To add a new sub-page to any portal (for example, `/doctor/consultations`):

1. Create the page file inside the respective folder:
   ```bash
   src/app/doctor/consultations/page.tsx
   ```
2. The page automatically inherits `src/app/doctor/layout.tsx`, including the sidebar, header, and server-side role check!
3. Add a navigation link to the sidebar in `src/app/doctor/layout.tsx`:
   ```ts
   { title: "Consultations", href: "/doctor/consultations", icon: Stethoscope }
   ```
4. If the page requires backend data, call `apiClient.get('/v1/doctor/consultations')` using the typed API client.
