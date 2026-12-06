> Status: Current | Last updated: 2026-12-06

# Web architecture

Next.js 16 App Router, React 19 and TypeScript deliver public information and separate clinician and organization portals. Tailwind CSS 4 styles the UI. React Hook Form and Zod handle form input. `src/app` owns routes and layouts, `src/features` owns workflows and services, `src/components` owns UI and shells, `src/lib` owns transport, config and auth, and `src/i18n` and `messages` own localization.

## Page routes

Backend paths below are relative to `/v1`. Protected routes additionally use `GET /auth/me` for session and eligibility checks.

| Route                    | Purpose                                                                  | Page-specific backend calls                                                                                                                  |
| ------------------------ | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                      | Public landing page                                                      | None                                                                                                                                         |
| `/about`                 | Project information                                                      | None                                                                                                                                         |
| `/contact`               | Contact information                                                      | None                                                                                                                                         |
| `/services`              | Service overview                                                         | None                                                                                                                                         |
| `/mobile-app`            | Mobile app information                                                   | None                                                                                                                                         |
| `/status`                | Dependency diagnostics                                                   | `GET /health` directly from the browser                                                                                                      |
| `/login`                 | Professional sign-in                                                     | `POST /auth/login`                                                                                                                           |
| `/signup`                | Practitioner onboarding                                                  | `POST /auth/register/practitioner`                                                                                                           |
| `/organization/register` | Organization onboarding                                                  | `POST /organizations/register`                                                                                                               |
| `/verify-otp`            | Account or recovery code verification                                    | `POST /auth/verify-otp`                                                                                                                      |
| `/forgot-password`       | Request a recovery code                                                  | `POST /auth/forgot-password`                                                                                                                 |
| `/reset-password`        | Set a password using a recovery code                                     | `POST /auth/reset-password`                                                                                                                  |
| `/unauthorized`          | Access-denied screen                                                     | None                                                                                                                                         |
| `/doctor`                | Workspace overview                                                       | None. Live dashboard metrics are Planned (not implemented).                                                                                  |
| `/doctor/patients`       | Consent-scoped patient list                                              | `GET /shared/patients`                                                                                                                       |
| `/doctor/records`        | Shared summary and FHIR export                                           | `GET /shared/patients`, `GET /shared/patients/:id/summary`, `GET /fhir/patients/:id/$everything`                                             |
| `/doctor/settings`       | View and update practitioner profile                                     | `GET /auth/me`, `GET/PATCH /practitioners/me`                                                                                                |
| `/doctor/schedule`       | Appointment scheduling. Planned (not implemented).                       | None                                                                                                                                         |
| `/doctor/mental-health`  | Mental health workspace. Planned (not implemented).                      | None                                                                                                                                         |
| `/org`                   | Organization workspace overview                                          | None at page level                                                                                                                           |
| `/org/staff`             | Current staff member and membership information                          | `GET /auth/me`. Staff management is Planned (not implemented).                                                                               |
| `/org/nodes`             | List, create and revoke organization integration clients                 | `GET/POST /organizations/me/api-clients`, `DELETE /organizations/me/api-clients/:id`                                                         |
| `/org/audits`            | Shared patient access and clinical writeback                             | `GET /shared/patients`, `GET /shared/patients/:id/summary`, `POST /shared/patients/:id/observations`, `POST /shared/patients/:id/conditions` |
| `/org/reports`           | Organization reports. Planned (not implemented).                         | None                                                                                                                                         |
| `/org/settings`          | View organization context. Settings edits are Planned (not implemented). | `GET /auth/me`                                                                                                                               |

## Session and transport

Web login, logout, profile and refresh use `/api/auth/login`, `/api/auth/logout`, `/api/auth/me` and `/api/auth/refresh`, forwarding to the corresponding backend auth endpoints. The BFF sets `hd_access_token` and `hd_refresh_token` as HttpOnly, Secure, SameSite=Strict cookies with 15-minute and seven-day lifetimes. Portal guards use live backend session and approval checks for `practitioner` and `org_staff`. The backend owns authorization and consent checks.

`/api/proxy/[...path]` matches explicit methods and anchored paths in [the allowlist](../src/lib/bff-allowlist.ts). It covers auth profile, role switch, onboarding/recovery, practitioner profile, organization registration and API clients, received consent, shared clinical reads and observation/condition writes, FHIR export/resource reads, and health/readiness. Protected calls forward a server-side bearer token. The BFF checks the request origin for mutations and returns no-store session responses.

React hooks own page and form state. The session store caches user information and coordinates BFF refresh. The API client normalizes HTTP and network failures, unwraps supported response envelopes, and works with page error states and the shared alert provider. `next-intl` loads English and Urdu from `messages`. The `hd_locale` cookie selects locale and the root layout sets RTL for Urdu. Portal copy still includes hard-coded English.

Unit/component checks run with `npm test`. Playwright runs with `npm run test:e2e`, including BFF negative cases. See [deployment](DEPLOYMENT.md) for the safe local backend configuration.

The [doctor service](../src/features/doctor/doctor-service.ts) uses the plural FHIR export path listed above.

## Backend integration conventions

Route code uses the shared API client for portal requests. The client supplies `X-Request-Id`, preserves the response request ID in typed errors, and supports request cancellation through Fetch. Send DTO fields only, trim ordinary text input, and omit absent optional fields where the contract permits. Surface safe messages and use the request ID for support without logging credentials or clinical data.

## S2-4 onboarding boundaries

The BFF consumes the documented organization challenge and practitioner application outcomes from backend development. Browser sign-in sends explicit doctor or organization portal intent. A wrong-portal result is translated and its optional destination is resolved through fixed mobile and admin pages. Pending practitioner sign-in and practitioner OTP produce a separate, ten-minute HttpOnly, Secure, SameSite=Strict application cookie scoped to /api. Only the exact application status, upload, UUID delete and resubmit methods can attach this credential to the proxy. The dedicated logout handler also accepts it for revocation. Clinical routes and full-session refresh use their existing authentication path. The application response never returns its bearer credential to browser JavaScript.

Organization OTP success opens a pending-approval page. Dashboard figures come from shared patients, received consents and organization API clients. Requests with unavailable data render retryable errors.
