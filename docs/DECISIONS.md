# HealthDastaan Web - Architectural & Technical Decisions Log

This document records the architectural and technology decisions made during the initial setup of the HealthDastaan web application.

---

### DEC-001: Component Library Implementation Strategy

- **Date**: October 2026
- **Context**: Next.js App Router required accessible, responsive UI primitives (Button, Input, Label, Card, Badge, Alert) styled with Tailwind CSS.
- **Decision**: Implemented a lightweight, hand-written shared component library in `src/components/ui/` utilizing `clsx` and `tailwind-merge` (`cn` utility), following standard shadcn/ui architectural conventions.
- **Rationale**: Eliminates external CLI generator incompatibilities across React 19 and Tailwind v4, while ensuring zero external runtime bloat, full styling flexibility, and strict TypeScript types.

---

### DEC-002: Dual-URL Architecture for API Connectivity

- **Date**: October 2026
- **Context**: The Next.js application runs both in client web browsers and as a server-side container inside an internal Docker network alongside the NestJS backend.
- **Decision**: Adopted a dual-URL resolution pattern in `src/lib/config.ts`:
  - `NEXT_PUBLIC_API_BASE_URL` (`http://localhost:3000` / `https://api.healthdastaan.com`): Inlined at build time for browser-side fetches.
  - `INTERNAL_API_BASE_URL` (`http://backend:3000`): Injected at runtime for server-side Next.js App Router components communicating over the `healthdastaan-net` Docker network bridge.
- **Rationale**: Prevents SSR network failures when server components attempt to resolve localhost from within isolated container namespaces.

---

### DEC-003: Internationalization (i18n) & RTL Layout Strategy

- **Date**: October 2026
- **Context**: HealthDastaan requires localization readiness with English default and Urdu stub, including automatic RTL (`dir="rtl"`) layout switching.
- **Decision**: Configured `next-intl` with cookie-backed locale negotiation (`NEXT_LOCALE`), dynamic direction injection on `<html>` (`dir={locale === "ur" ? "rtl" : "ltr"}`), and translation catalogs isolated in `messages/en.json` and `messages/ur.json`.
- **Rationale**: Keeps all UI text strictly externalized from React components, simplifies locale switching without mandatory route prefixes on every single path, and provides instant visual feedback for RTL validation.

---

### DEC-004: Role-Guard Architecture (UI Convenience vs. Backend Truth)

- **Date**: October 2026
- **Context**: The application serves three portals (`/doctor`, `/org`, `/admin`) from one domain.
- **Decision**: Implemented an edge-level middleware guard (`src/middleware.ts`) and server-side layout assertions (`assertPortalRole`) reading a `mock_role` cookie for developer UI navigation.
- **Rationale**: Explicitly documented across all code files that client-side role guards are UX convenience aids only. The NestJS backend is the sole cryptographic authority verifying JWT signatures, role assignments, and patient consent contracts on every API request.

---

### DEC-005: Node LTS Pinning

- **Date**: October 2026
- **Context**: Need reproducible build environments across developer workstations, Docker, and GitHub Actions CI.
- **Decision**: Pinned Node.js 22 LTS (`22.14.0`) in `.nvmrc`, `Dockerfile`, and GitHub Actions workflow.
- **Rationale**: Node 22 is the active Long Term Support release offering long-term stability and modern V8 performance optimizations.
