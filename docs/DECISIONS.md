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
- **Context**: The application serves Doctor and Organization portals from one domain.
- **Decision**: Implemented an edge-level middleware guard (`src/middleware.ts`) and server-side layout assertions (`assertPortalRole`) using the role returned after live authentication as a routing hint.
- **Rationale**: Explicitly documented across all code files that client-side role guards are UX convenience aids only. The NestJS backend is the sole cryptographic authority verifying JWT signatures, role assignments, and patient consent contracts on every API request.

---

### DEC-005: Node LTS Pinning

- **Date**: October 2026
- **Context**: Need reproducible build environments across developer workstations, Docker, and GitHub Actions CI.
- **Decision**: Pinned Node.js 22 LTS (`22.14.0`) in `.nvmrc`, `Dockerfile`, and GitHub Actions workflow.
- **Rationale**: Node 22 is the active Long Term Support release offering long-term stability and modern V8 performance optimizations.

---

### DEC-006: Shared Frontend Integration Contracts

- **Date**: November 2026
- **Context**: The web client must connect multiple role-based portals to a versioned NestJS API without duplicating transport, error, URL, or authorization assumptions.
- **Decision**: All backend calls use the shared `apiClient`, all API payloads use explicit TypeScript types, all failures normalize to `ApiError`, and all server/browser URL selection goes through `getApiBaseUrl()`. Feature code must not hard-code hosts, parse ad-hoc errors, or bypass the request-ID mechanism.
- **Rationale**: One integration boundary makes authentication, observability, retries, testing, and future backend contract changes reusable across every portal. It also prevents browser code from accidentally using Docker-only hostnames.

---

### DEC-007: Backend Authority and Frontend UX Guards

- **Date**: November 2026
- **Context**: Portal middleware and layouts need to guide local navigation while the real authentication and consent system is being integrated.
- **Decision**: Frontend middleware, layouts, hidden navigation, and development role switches are UX conveniences only. The backend must enforce token validity, role/organization permissions, patient consent, and every sensitive action on every request. Mock role behavior must be development-only and must never be enabled in production.
- **Rationale**: A client-side redirect cannot provide security and can be bypassed. The backend remains the authorization authority for every API request.

---

### DEC-008: Privacy-First Data Loading

- **Date**: November 2026
- **Context**: HealthDastaan handles patient records and mental-health telemetry, which require least-privilege access and careful handling in browser UI.
- **Decision**: Portal features fetch only the fields required for the current screen, keep patient data out of URLs and logs, provide explicit consent/forbidden/degraded states, and clear cached protected data on logout, expiry, or account changes.
- **Rationale**: Data minimization reduces the impact of accidental exposure and aligns the UI with backend consent enforcement. Shared states and cache cleanup also prevent stale data from appearing under the wrong user or role.

---

### DEC-009: Contract-First Backend Integration

- **Date**: November 2026
- **Context**: The current web repository contains scaffold assumptions for authentication, health, and error responses while the backend remains a separate service.
- **Decision**: Before implementing live portal features, verify endpoint paths, DTOs, token transport, error shapes, pagination, date formats, CORS/CSRF, and Docker networking against the backend source or OpenAPI contract. Unknown fields and endpoint behavior must not be guessed or silently defaulted.
- **Rationale**: Contract-first integration prevents false-success UI, inconsistent error handling, and environment-specific failures. Deviations are recorded in this decision log and in `docs/WEB_DETAILS_AND_CURRENT_STATE.md`.

---

### DEC-010: Runtime Validation at External Boundaries

- **Date**: November 2026
- **Context**: TypeScript types disappear at runtime, so a backend response can violate the documented contract while still being cast to a frontend interface.
- **Decision**: Validate externally received health payloads with Zod before storing or rendering them. Invalid payloads raise a typed `BackendContractError` containing the contract name and validation issues.
- **Rationale**: Explicit boundary validation prevents malformed or changed backend responses from becoming false-success UI. The pattern can be extended to authentication and domain DTOs after the backend contract is verified.

---

### DEC-011: Development Mock Isolation

- **Date**: November 2026
- **Context**: The authentication scaffold previously included local mock login and role switching.
- **Decision**: Live backend authentication is required in every environment. No mock login, mock role, or development-only portal access exists.
- **Rationale**: The website must expose real integration failures and must never present a developer shortcut as a valid role.

---

### DEC-012: Supplied Official Brand Assets

- **Date**: November 2026
- **Context**: The application had a hand-drawn SVG approximation while the repository already contained the official HealthDastaan logo assets.
- **Decision**: Use the supplied official logo assets from `public/` for the shared compact brand mark, and use the official-mark ICO at `src/app/favicon.ico` for Chrome/browser tabs and document metadata. Brand usage must go through the shared branding component rather than duplicating logo artwork.
- **Rationale**: Centralizing the supplied artwork keeps branding consistent across landing, authentication, portal, status, error, and browser-tab surfaces while preserving one place to update the asset behavior.

---

### DEC-013: Explicit API Transport Failures

- **Date**: November 2026
- **Context**: Browser `fetch` failures and malformed successful responses otherwise surface as inconsistent native errors or silent empty data.
- **Decision**: The shared API client converts network and cancellation failures to `ApiTransportError` with stable error codes, status `0`, and the generated request ID. A successful response with unreadable JSON or text raises an explicit `ApiError` instead of silently returning an empty value.
- **Rationale**: Shared, observable failure semantics let every portal render reliable retry/degraded-service states and let support correlate failures without exposing backend payloads.

---

### DEC-014: Plain-Language Public Experience

- **Date**: November 2026
- **Context**: General visitors should understand the service without knowing healthcare standards, infrastructure terms, or internal engineering vocabulary.
- **Decision**: Public landing and account pages use plain language for privacy, sharing choices, connected care, and wellbeing. Technical terms remain limited to staff/admin areas and implementation documentation.
- **Rationale**: Clear language improves trust and accessibility for patients and families while preserving technical detail where professional users need it.

---

### DEC-015: Patient-First Authentication Integration

- **Date**: November 2026
- **Context**: The backend treats patients as global identities that may later also have practitioner or organization relationships. The web client must not model a patient as an organization-scoped admin account.
- **Decision**: Patient sign-in, registration, verification, password recovery, and account settings are the primary public authentication journey. The frontend consumes dynamic backend roles and must support a user with both patient and practitioner roles without replacing or duplicating the underlying identity.
- **Rationale**: A global patient identity preserves one longitudinal health record across care organizations. Keeping patient flows separate from administrative flows prevents the public experience from being shaped around internal operator accounts.

---

### DEC-016: Secure Session Lifecycle for Patient Accounts

- **Date**: November 2026
- **Context**: Backend authentication uses refresh-token rotation with hashed storage and replay-family revocation, and blocked or suspended accounts revoke active sessions.
- **Decision**: The web client must use the backend’s secure session/refresh mechanism, never persist raw refresh tokens in local storage, and must clear protected client state on logout, expiry, refresh failure, account blocking, or account switching. The client must treat a blocked/suspended response as a forced sign-out, not as a recoverable generic error.
- **Rationale**: The frontend must preserve the backend’s replay detection and immediate revocation guarantees. Browser convenience must not weaken token confidentiality or leave protected patient data visible after session invalidation.

---

### DEC-017: Safe Patient Authentication Messaging

- **Date**: November 2026
- **Context**: The backend deliberately uses generic authentication failures and constant-time checks to prevent account enumeration.
- **Decision**: Patient login, registration, and recovery screens must display backend-safe generic messages, must not reveal whether an email/phone exists, and must not log passwords, tokens, national identifiers, or recovery codes. Client validation may improve input quality but must not replace backend validation.
- **Rationale**: Matching the backend’s anti-enumeration behavior prevents the UI from reintroducing the information leak that the API avoids. Consistent messages also make public account flows safer to translate and maintain.

---

### DEC-018: Patient Authentication Abuse Controls

- **Date**: November 2026
- **Context**: Backend authentication endpoints enforce IP throttling and temporary account lockout after repeated failed passwords.
- **Decision**: The web client must present rate-limit and temporary-lockout responses as a clear retry-later state, avoid automatic retry loops, disable duplicate submissions while a request is pending, and preserve the backend-provided request ID for support.
- **Rationale**: Client behavior must cooperate with brute-force defenses instead of amplifying traffic or confusing patients during a lockout window.

---

### DEC-019: Strict DTO-Compatible Form Payloads

- **Date**: November 2026
- **Context**: The backend rejects unknown properties and normalizes optional values before validation.
- **Decision**: Each web form submits only fields defined by the verified backend DTO, trims user-entered strings, omits unsupported empty optional fields, and maps field-level validation errors without sending UI-only fields.
- **Rationale**: Strict payload construction prevents avoidable `400` responses and keeps public forms compatible with the backend’s whitelist/forbid-unknown-fields policy.

---

### DEC-020: Privacy-Safe Patient Data and Logging

- **Date**: November 2026
- **Context**: Backend logging redacts credentials, tokens, phone numbers, national identifiers, and patient information; raw mental-health conversations are not retained.
- **Decision**: The web client must not log patient payloads, credentials, bearer tokens, refresh tokens, CNIC/passport values, or raw mental-health conversations. Browser error views show safe messages and request IDs only, and patient identifiers stay out of URLs and analytics events.
- **Rationale**: Privacy controls must hold across the complete request path, not only inside the backend. Minimizing browser exposure reduces the impact of client errors, support captures, and third-party tooling.

---

### DEC-021: Backend Authorization Boundaries for Patient Records

- **Date**: November 2026
- **Context**: Backend record queries are scoped to the current patient identity or an active practitioner consent grant, with row-level tenant isolation and BOLA/IDOR defenses.
- **Decision**: Patient-facing web routes use the current authenticated identity and server-authorized resource references; they never trust patient IDs, organization IDs, or role values supplied only by the browser. The UI must represent forbidden, consent-required, suspended, and not-found states distinctly where the backend contract supports them.
- **Rationale**: Frontend route protection cannot prevent object-level authorization attacks. Explicitly preserving backend scoping rules prevents future patient screens from accidentally constructing insecure direct-object requests.

---

### DEC-022: Professional-Only Web Scope

- **Date**: November 2026
- **Context**: The HealthDastaan web application is intended for doctors, hospitals, clinics, laboratories, and platform operators. Patients will use the supported patient channel rather than this website.
- **Decision**: The public website explains the service and offers professional sign-in, practitioner registration, and organization registration. Patient registration, patient dashboards, and patient-specific marketing journeys are not exposed as web routes. Doctor and organization portals remain protected, and patient data is shown only when the backend authorizes a professional request.
- **Rationale**: Separating professional operations from patient access keeps the website focused, reduces accidental exposure, and prevents the web client from inventing a patient experience that is not part of the approved product scope.

---

### DEC-023: Honest API Surface Coverage

- **Date**: November 2026
- **Context**: The supplied backend reference documents practitioner authentication, organization registration, organization API clients, client credentials, and administrative organization review. It does not provide complete appointment, staff-members, reports, or doctor patient-list DTOs.
- **Decision**: Implement every documented doctor/organization endpoint through shared typed services and runtime transport error handling. For undocumented portal areas, provide protected empty/degraded states rather than fabricated records or guessed endpoints. New endpoints require their DTOs and authorization rules to be added to the backend API catalog before web integration.
- **Rationale**: A professional interface must not display false clinical or operational data. Contract-first gaps are visible to users and maintainers until the backend contract is available.

---

### DEC-024: Session Transport Pending Backend Cookie Contract

- **Date**: November 2026
- **Context**: The backend reference returns access and refresh tokens in JSON and describes secure web cookies as the recommendation, but it does not define a cookie-based web session or same-origin BFF endpoint.
- **Decision**: The web adapter currently keeps the returned session only for the browser session and rotates it through the documented refresh endpoint. This is an integration bridge, not the final high-assurance transport; production hardening must move refresh-token handling to an HttpOnly, Secure, SameSite cookie managed by a backend/BFF contract.
- **Rationale**: The limitation is recorded rather than hidden. It prevents future contributors from treating browser session storage as the intended long-term handling for refresh credentials.

---

### DEC-025: Unified Public Navigation and No Status Page

- **Date**: November 2026
- **Context**: Public routes had duplicated headers and footers, and the website exposed a system-status page that is not part of the professional-facing product journey.
- **Decision**: All public pages use the shared `PublicHeader` and `PublicFooter` components. The system-status route and its navigation links are removed. Authenticated doctor and organization portals continue using their dedicated protected workspace shell.
- **Rationale**: One navigation system keeps branding, access links, responsive behavior, and theme controls consistent. Removing status from the public product surface avoids exposing an operational page that users do not need.

---

### DEC-026: Live Two-Role Web Access Only

- **Date**: November 2026
- **Context**: The website previously included development-only role shortcuts and a third platform-admin portal for layout testing.
- **Decision**: The web application exposes only the live Doctor and Organization roles. Developer fast-track controls, `mock_role`, mock tokens, mock sessions, and the platform-admin web portal are removed. A portal route is entered only after `/v1/auth/login` returns a supported role; the backend remains the authorization authority for every protected API request.
- **Rationale**: Development shortcuts can hide integration failures and create misleading access behavior. A two-role live surface keeps the website aligned with the approved product scope and real backend identity responses.

---

### DEC-027: Professional-Only Website Scope

- **Date**: November 2026
- **Context**: The backend reference includes patient and platform-administration endpoints, but this website is being delivered for healthcare professionals and organizations.
- **Decision**: The web application exposes only live Doctor and Organization journeys. Patient and platform-administration routes, UI, mock role controls, and corresponding frontend service methods are not included. Backend endpoints documented for other clients remain backend concerns and are not web routes.
- **Rationale**: Keeping the website scope explicit prevents unsupported user journeys from being exposed and keeps the navigation, authentication, and authorization model consistent.

---

### DEC-028: Consistent Human-Centered Interaction

- **Date**: November 2026
- **Context**: Public and protected pages need to feel calm, predictable, and polished across desktop and mobile layouts.
- **Decision**: Shared navigation owns active-page state, mobile navigation, accessible labels, and focus indicators. Shared layouts provide consistent responsive spacing, subtle transitions, smooth scrolling, and reduced-motion support. Loading, error, and retry states use clear, non-technical feedback.
- **Rationale**: Centralizing interaction behavior gives every page a consistent experience and avoids repeated, fragile page-level implementations.

---

### DEC-029: Workspace-Owned Onboarding Paths

- **Date**: November 2026
- **Context**: Practitioner and organization accounts have different registration requirements and should be clearly separated in the public journey.
- **Decision**: Practitioner registration uses `/doctor/signup` and organization registration uses `/org/signup`. These paths are publicly rewritten to the existing onboarding forms before protected portal layout guards run. Legacy onboarding paths remain compatible but are no longer used in navigation.
- **Rationale**: Workspace-owned paths reduce confusion, make account intent clear, and prevent public registration pages from being blocked by protected portal layouts.

---

### DEC-030: Code Complexity Analysis, Quality Standards, and Efficient API Utilization (ADR-021 Alignment)

- **Date**: November 2026
- **Context**: The HealthDastaan web client handles clinical workflows, multi-tenant facility governance, and mission-critical telemetry. Sub-optimal code patterns, duplicate network calls, or client-side trust assumptions introduce performance degradation and security vulnerabilities under high traffic.
- **Decision**: Enforce strict code quality and API efficiency standards across all web modules:
  1. **Algorithmic Analysis & Performance**: All code must prioritize $O(1)$ dictionary/map lookups, avoid nested loops over collections, memoize expensive calculations/computations, and prevent unnecessary React component re-renders.
  2. **Efficient API Utilization**: Feature code must not issue redundant requests or poll unnecessarily. Endpoints must be called with selective parameters, debounced form submissions, in-flight request deduplication, and concurrency-safe token refresh locking to eliminate refresh storms.
  3. **Zero-Client-Trust & Strict Payload Sanitization**: While the frontend enforces ergonomic client-side validation schemas (via Zod), all authorization, role boundaries, and business rules remain strictly backend-authoritative. Payloads submitted to the backend must be trimmed, sanitized, and stripped of unsupported optional properties to conform to strict backend DTO whitelisting.
  4. **Strict Typing & Error Normalization**: No `any` types permitted in API communications or domain features. All network, parse, and HTTP errors must be normalized through the centralized `ApiError` / `ApiTransportError` pipeline, preserving backend `requestId` correlation without exposing sensitive clinical or token data in UI or browser console logs.
- **Rationale**: Direct alignment with Backend ADR-021 guarantees high-concurrency responsiveness, prevents unnecessary infrastructure costs, and ensures robust, maintainable, and observable code across developer teams.

---

### DEC-031: Web Role Scoping, OTP-Only Password Reset, Rate Limit Cooldown, and Confirmed Invalidation

- **Date**: November 2026
- **Context**: Platform admins (`admin`) and patients (`patient`) attempted web portal access, but HealthDastaan Web is strictly reserved for healthcare practitioners (`practitioner`) and facilities (`organization`). Additionally, previous password reset flows exposed raw UUID `userId` inputs to end users, sessions could be accidentally terminated without confirmation, and client-side brute-force lockout was not visually communicated.
- **Decision**: Implemented five comprehensive authentication and session security enhancements:
  1. **Strict Two-Role Web Surface**: Login resolves only `doctor` and `org` portal roles. Platform-only administrators are rejected with guidance that administration is managed via dedicated infrastructure; patients are rejected with instructions to download the HealthDastaan mobile app.
  2. **Confirmed Session Termination & Backend Invalidation**: Any logout trigger (navbar, top bar, sidebar, or login switch account) requires confirmation via `LogoutConfirmDialog`. Upon confirmation, the client calls `POST /v1/auth/logout` sending `{ refreshToken }` with `Authorization: Bearer <accessToken>` to revoke the refresh token in the backend before purging local storage and cookies.
  3. **OTP-Only Password Recovery**: Users only provide the 6-digit verification code (`#reset-code`) and new password (`#reset-password`). The raw `userId` is managed silently via session/query context and never displayed or required from the user.
  4. **Active Rate Limit Cooldown**: Enforces a 60-second cooldown timer after 5 consecutive failed attempts or upon receiving HTTP 429 from the backend, disabling the submit button and showing a real-time countdown.
  5. **Route Access Matrix**: Authenticated users visiting guest auth routes (`/login`, `/signup`, `/doctor/signup`, `/org/signup`, `/forgot-password`, `/reset-password`) are automatically redirected to their active dashboard (`/doctor` or `/org`). Doctor and Organization portals enforce strict role boundaries, blocking cross-portal access.
- **Rationale**: Protects clinical interfaces, aligns directly with backend security contracts, prevents brute-force credential stuffing, and delivers an enterprise-grade user experience.

---

### DEC-032: Web Performance Standards, Zero-Render-Blocking Architecture, and Core Web Vitals Optimization

- **Date**: November 2026
- **Context**: Rapid page loads, low latency, and smooth UI responsiveness are critical for clinical and administrative healthcare users. Initial analysis revealed render-blocking external font imports (`@import url(...)` in CSS), uncached static assets (`Cache-Control: max-age=0`), high-resolution PNG image payloads for compact emblems, and opportunities for package import tree-shaking.
- **Decision**: Established a mandatory architectural standard to keep the web application fast, lightweight, and responsive across all devices and connection speeds:
  1. **Zero Render-Blocking Font Architecture**: Eliminate external `@import url("https://fonts.googleapis.com/...")` in CSS. Use Next.js self-hosted `next/font/google` (`Plus_Jakarta_Sans`) with `display: "swap"` and preloading to eliminate external network roundtrips and eliminate Cumulative Layout Shift (CLS = 0).
  2. **Aggressive Immutable Caching for Static Assets**: Configure HTTP response headers in `next.config.ts` so static bundles, images, icons, and fonts are served with `Cache-Control: public, max-age=31536000, immutable`, enabling instant 0ms repeat navigation from browser cache.
  3. **High-Performance Image Optimization**: Utilize production image optimization via `sharp`, modern formats (WebP/AVIF), exact display sizes, and `priority` preloading on above-the-fold emblems to accelerate Largest Contentful Paint (LCP).
  4. **Package Import Tree-Shaking & Compression**: Enable `optimizePackageImports: ["lucide-react"]`, `compress: true`, and remove `x-powered-by` in Next.js configuration to minimize JavaScript chunk sizes and reduce Time to Interactive (TTI).
  5. **Edge-Aware Routing and Viewport Prefetching**: Leverage Next.js viewport prefetching on all `<Link>` components and lightweight edge middleware checks so that page transitions feel instantaneous.
- **Rationale**: Clinical workspaces require immediate, friction-free access to health workflows. Eliminating network bottlenecks and enforcing strict performance standards guarantees exceptional Core Web Vitals (FCP, LCP, CLS, INP) and an outstanding user experience.

---

### DEC-033: Unified Clinical Alert & Toast Notification System

- **Date**: November 2026
- **Context**: The web platform needed an institutional, Apple-grade alert & notification system to communicate operational outcomes (e.g. login success, clinical session active, network error, validation failure) across public and clinical workspaces without crude browser dialogs or developer debug text.
- **Decision**: Implemented an accessible, lightweight, and reactive Toast & Alert architecture (`@/components/ui/alert-system`):
  1. **Global React Context Provider**: Mounted at root `layout.tsx` (`<AlertProvider>`), providing the `useAlert()` hook with typed methods: `alert.success()`, `alert.error()`, `alert.warning()`, and `alert.info()`.
  2. **Institutional Visual Styling**: Positioned at the bottom-right of the viewport (`bottom-5 right-5` with `flex-col-reverse`), ensuring active clinical notices stack cleanly without obstructing the primary navigation header or workstation menus. Styled using the Clinical Vitality color system (`--secondary-cyan`, `--tertiary-emerald`, `--error`), smooth cubic-bezier transitions (`cubic-bezier(0.16, 1, 0.3, 1)`), glassmorphism backdrop blur, and animated auto-dismiss progress indicators.
  3. **Accessibility**: Conforms to WAI-ARIA with `role="alert"` for errors and `role="status"` for non-critical notices. Supports pause-on-hover, stack limits (maximum 4 simultaneous notices), and manual dismissal.
- **Rationale**: Elevates user feedback to enterprise standards, ensures smooth HCI feedback loops, and eliminates raw technical exception displays.

---

### DEC-034: Cross-Environment Cookie Security & Production Fallback Alignment

- **Date**: November 2026
- **Context**: In production environments (Vercel, custom HTTPS domains), client-side cookie assignment lacked HTTPS `Secure` attributes, Edge Middleware race conditions could clear newly set cookies during asynchronous flight requests, and missing `NEXT_PUBLIC_API_BASE_URL` env vars defaulted to `localhost:3000`, causing mixed-content failures.
- **Decision**: Hardened authentication persistence and cross-environment deployment reliability:
  1. **Secure Cookie Assignment**: Dynamic protocol detection automatically attaches `; Secure; SameSite=Lax` on all HTTPS connections for `hd_access_token`, `portal_role`, and `hd_user_roles`.
  2. **Production API Fallback**: In `src/lib/config.ts`, production builds safely default to `https://api.healthdastaan.com` if `NEXT_PUBLIC_API_BASE_URL` is omitted, eliminating mixed-content and connection-refused errors on cloud deployments.
  3. **Guaranteed Cookie Settlement**: Replaced instant RSC `router.push()` upon initial login with `window.location.assign()`, guaranteeing that browser cookie state is committed to network headers before Vercel Edge Middleware evaluates the initial workstation request.
- **Rationale**: Completely resolves deployment workstation bounce-back issues while strictly maintaining Zero-Client-Trust verification across both local development and cloud production.
