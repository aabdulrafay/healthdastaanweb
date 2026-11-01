# HealthDastaan Web — Details, Current State & Full Implementation Plan

## 1. Purpose

This document is the working source of truth for the HealthDastaan web client. It records:

- what is currently implemented;
- what is still mocked or incomplete;
- how the web client must communicate with the backend;
- reusable rules for adding future features safely; and
- the complete order of work for replacing the scaffold with a production-ready application.

The web client is a single Next.js App Router application containing the doctor and organization portals. This website is for professional users; patients use the supported patient channel rather than this website. The backend remains the authority for authentication, authorization, consent, patient data, auditability, and business rules.

## 2. Current Web State

### 2.1 Implemented foundation

- Next.js App Router with a standalone Docker build.
- React and strict TypeScript application structure.
- Three portal entry points:
  - `/doctor` for clinicians and specialists;
  - `/org` for healthcare organizations;
- Public routes for `/`, `/about`, `/services`, `/contact`, `/login`, `/forgot-password`, `/doctor/signup`, `/org/signup`, `/verify-otp`, `/reset-password`, `/unauthorized`, and the custom 404 page.
- Practitioner onboarding uses `/doctor/signup`; organization onboarding uses `/org/signup`. Legacy `/signup` and `/organization/register` routes remain as compatibility entry points.
- Shared UI primitives in `src/components/ui/`.
- Official HealthDastaan branding assets are centralized in `public/logo.png`, `public/logo-black.png`, and `public/logo-white.png`; compact brand placements use the supplied official mark through `BrandEmblem`, and Chrome/browser tabs use the generated official `src/app/favicon.ico`.
- Shared portal shell and language switcher in `src/components/layout/`.
- English and Urdu message catalogs in `messages/`.
- Cookie-backed locale selection with automatic LTR/RTL document direction.
- Typed `apiClient` with:
  - browser/server base-URL selection;
  - JSON request serialization;
  - query parameter handling;
  - generated `X-Request-Id`;
  - response parsing; and
  - normalized `ApiError` failures.
- Explicit transport and response-read failures with stable error codes and request IDs.
- Central types for roles, sessions, backend errors, health responses, and navigation.
- Middleware and server-layout role checks for local portal navigation.
- Unit tests for authentication form behavior and API-client behavior.
- Playwright smoke coverage for landing, login, unauthorized access, a mock doctor portal, and Urdu RTL behavior.
- Docker Compose configuration for the web container and the shared `healthdastaan-net` network.

### 2.2 Deliberate scaffold/stub behavior

The following items are not production functionality yet:

- `authService.login` simulates a successful login and returns a mock token/session.
- Portal role cookies are only server-rendered routing hints created after live login; they are not an authentication mechanism.
- Portal pages display initial dashboard shells rather than live patient, staff, audit, or telemetry data.
- No complete access-token lifecycle, refresh flow, logout endpoint integration, session revocation, or server-side user session exists yet.
- No production-grade data fetching/cache policy, mutation invalidation policy, or domain-specific API hooks exists yet.
- Backend endpoint paths and response DTOs beyond the documented health/error/auth assumptions must be confirmed from the NestJS repository before implementation.
- Public-facing landing and account copy avoids internal engineering terms and explains privacy, sharing choices, and connected care in plain language.
- The account forms are UI-ready but remain explicitly pending backend account-service integration; they do not claim to create accounts or send recovery email until those endpoints are verified.
- Backend ADR alignment has been recorded for patient-first identity, dynamic multi-role sessions, refresh-token rotation, verification codes, account lockout, anti-enumeration, strict DTO payloads, privacy-safe logging, and object-level authorization.
- Professional-only web scope is now explicit: practitioner and organization onboarding are supported; patient web onboarding is not.
- Implemented documented services: practitioner registration/login/profile/OTP/recovery/session lifecycle; organization registration; organization API-client listing, provisioning, revocation; client-credentials exchange; and organization admin review service methods.
- Protected pages now use live API service boundaries or honest contract-pending states instead of presenting fabricated clinical or facility data.

### 2.3 Current risks and inconsistencies to resolve

1. Mock role checks must never be treated as backend authorization.
2. The real token transport must be selected and applied consistently to browser and server requests.
3. API base URLs must include the backend API prefix only once. The chosen convention must be documented and tested.
4. The frontend and backend must share one versioned error, pagination, request-ID, and date/time contract.
5. Patient and mental-health data must not be logged, placed in URLs, or exposed to unauthorized portal components.
6. Loading, empty, expired-session, forbidden, validation, network, and backend-degraded states must be designed before connecting live data.
7. The documented host ports and deployment domains must be verified against the actual backend and reverse-proxy deployment.
8. Patient login/registration/recovery must use the verified backend DTOs and must not be implemented from the current placeholder form fields alone.

### 2.4 Phase 0 progress

- Completed: runtime health-contract parser and focused malformed-response tests.
- Pending: verify all endpoint and DTO assumptions against the NestJS backend repository.
- Pending: approve token transport, refresh, logout, CORS/CSRF, and session-expiry behavior.
- Completed: developer fast-track roles, mock login, mock-role creation, mock tokens, and the admin web portal are removed.
- Completed: API network failures and malformed successful responses are surfaced as typed errors.
- Confirmed from backend ADRs: patients are global identities and may have more than one role; the frontend must consume dynamic roles rather than assuming one fixed role.
- Confirmed from backend ADRs: refresh tokens are rotated and hashed server-side; the frontend must use the secure session contract and clear protected state on revocation.
- Confirmed from backend ADRs: login failures are generic, authentication is rate-limited, repeated failures can lock an account temporarily, and blocked accounts revoke sessions.
- Confirmed from backend ADRs: unknown form fields are rejected, sensitive values are redacted from logs, and patient record access is scoped by identity/consent.

## 3. Backend Details and Integration Contract

This section defines the contract the web client expects. Endpoint names and DTO fields marked **to verify** must be checked against the backend repository before code is written.

### 3.1 Backend responsibilities

The NestJS backend is responsible for:

- credential verification and token issuance;
- token signature and expiry validation;
- role and organization membership authorization;
- patient consent and purpose-of-use enforcement;
- patient, clinical, organization, telemetry, and audit data persistence;
- FHIR interoperability and federation boundaries;
- rate limiting, security logging, and request correlation;
- health checks for backend, database, and AI dependencies; and
- stable versioned API contracts under `/v1`.

The frontend may hide navigation or redirect for user experience, but every sensitive backend request must independently enforce the rules above.

### 3.2 Transport and URL rules

| Context             | Configuration              | Expected use                                              |
| ------------------- | -------------------------- | --------------------------------------------------------- |
| Browser/client code | `NEXT_PUBLIC_API_BASE_URL` | Publicly reachable backend URL                            |
| Next.js server code | `INTERNAL_API_BASE_URL`    | Docker-network backend URL                                |
| Backend API version | `/v1`                      | Use the backend’s versioned route convention consistently |
| Correlation         | `X-Request-Id`             | Send a request ID and preserve the response ID in errors  |

`src/lib/config.ts` resolves the internal URL on the server and the public URL in the browser. Do not bypass this helper with hard-coded hosts.

### 3.3 Expected contracts

#### Professional authentication — backend contract confirmed

- `POST /v1/auth/login`
  - request: `{ email, password }`;
  - expected success: access token/session plus user identity and role;
  - expected failures: invalid credentials, locked account, unverified account, rate limit.
- `POST /v1/auth/refresh` — required if refresh tokens are used.
- `POST /v1/auth/logout` — required if the backend supports revocation.
- `GET /v1/auth/me` — recommended source for the current authenticated user.

- Practitioner registration uses `POST /v1/auth/register/practitioner`.
- Registration and password recovery use `POST /v1/auth/verify-otp`, `POST /v1/auth/forgot-password`, and `POST /v1/auth/reset-password`.
- Login failures must be shown generically; the UI must not identify whether an account exists.
- The client must cooperate with IP throttling, temporary lockout, blocked/suspended status, and immediate session revocation.
- The backend supports dynamic `roles: string[]`; the frontend must not reduce a patient/practitioner dual-role response to one guessed role.
- The token must not be stored in an unsafe browser storage mechanism. Prefer the backend’s HttpOnly secure cookie/session contract when available; record the final transport after API catalog verification.
- Current bridge status: the supplied backend returns tokens in JSON but does not define a web-cookie/BFF endpoint. The adapter keeps the pair only in browser session-scoped storage and rotates it through `/v1/auth/refresh`; this must be replaced with an HttpOnly Secure SameSite cookie flow before high-assurance production deployment.

#### Organization APIs — documented and wired

- `POST /v1/organizations/register` — facility onboarding for hospital, clinic, laboratory, or other.
- `GET /v1/organizations/me/api-clients` — list facility integration clients.
- `POST /v1/organizations/me/api-clients` — provision an integration client.
- `DELETE /v1/organizations/me/api-clients/:id` — revoke an integration client.
- `POST /v1/auth/client-credentials` — exchange client credentials for a machine-to-machine token.
- `GET /v1/admin/organizations`, `GET /v1/admin/organizations/:id`, and `PATCH /v1/admin/organizations/:id/status` — available to the platform-admin service boundary, not organization members.

#### Contract gaps kept visible

The supplied backend reference does not define complete DTOs for appointments, organization membership management, facility reports, organization audits, or a doctor-specific patient directory. The corresponding protected pages intentionally show a contract-pending state and must not guess routes or response fields.

#### Health

- `GET /v1/health`
- The web client currently models `status`, `timestamp`, and indicators for `backend`, `database`, and `ai`.
- The actual response should be validated and mapped explicitly; unknown fields must not silently become a healthy state.

#### Domain areas — endpoint names to verify

- Doctor: patient lookup, patient summary, consent status, clinical records, appointments, and mental-health telemetry.
- Organization: organization profile, staff, roles, departments, federation/FHIR nodes, and operational status.
- Admin: audit events, users/organizations, platform metrics, security events, and administrative actions.

### 3.4 Required backend contract work before feature coding

1. Obtain the backend OpenAPI/DTO/source contract.
2. Confirm route prefixes, HTTP methods, auth requirements, role policies, and consent policies.
3. Confirm success, validation, pagination, date/time, and error response shapes.
4. Confirm token transport, refresh behavior, logout semantics, and session expiry behavior.
5. Confirm CORS, cookie, CSRF, proxy, and Docker-network configuration.
6. Confirm test accounts and non-production seed data that contain no real patient information.
7. Record any deviations from this document in `docs/DECISIONS.md`.

## 4. Reusable Engineering Rules

### 4.1 API access

- Use `apiClient` for all backend calls.
- Use typed request/response DTOs; do not use `any` for API payloads.
- Use relative versioned endpoints such as `/v1/...`; do not concatenate hosts in feature code.
- Preserve `ApiError` fields and display safe, user-facing messages.
- Include request IDs in support/error views without exposing sensitive payloads.
- Keep server-only secrets and internal hostnames out of client components.

### 4.2 Authentication and authorization

- Replace mock login before connecting protected data.
- Treat backend authorization and consent decisions as authoritative.
- Keep frontend guards as UX optimization only.
- Do not infer permissions from an email, URL, hidden menu, or client state.
- Clear user data and cached queries on logout, token expiry, or account switch.
- Handle `401` and `403` separately: re-authenticate for the former; show an access/consent explanation for the latter.

### 4.3 Data and privacy

- Minimize patient data fetched and rendered for each screen.
- Do not put patient identifiers, clinical details, or tokens in query strings or logs.
- Use explicit loading, empty, forbidden, consent-required, and degraded-service states.
- Mask sensitive values where full values are not required.
- Keep audit-related UI read-only unless a backend mutation and confirmation flow exists.

### 4.4 UI, localization, and accessibility

- Reuse components from `src/components/ui/` and the portal layout.
- Put all user-visible strings in both `messages/en.json` and `messages/ur.json`.
- Test Urdu layout with `dir="rtl"`; avoid directional CSS assumptions.
- Use semantic headings, labels, keyboard navigation, focus states, and accessible error messages.
- Keep domain components in the relevant `src/features/<domain>/` area.

### 4.5 Testing and delivery

- Add unit tests for schemas, mappers, guards, and error handling.
- Add integration tests for each backend adapter using deterministic fixtures or a contract mock.
- Add Playwright coverage for the critical path of each portal.
- Run `npm run typecheck`, `npm run lint`, `npm run test`, and the relevant Playwright tests before merging.
- Verify both local non-Docker and Docker-network URL resolution.

## 5. Full Implementation Plan

### Phase 0 — Baseline and contract freeze

1. Identify the backend repository commit/environment used for integration.
2. Export or inspect the backend OpenAPI/DTO contracts.
3. Resolve the authentication/token/cookie strategy.
4. Confirm API prefix, CORS, CSRF, proxy, and Docker network settings.
5. Create a versioned frontend contract map for auth, health, errors, pagination, and dates.
6. Add contract fixtures using synthetic data only.

**Exit criteria:** endpoint and DTO map reviewed; token flow and error contract approved; no implementation proceeds on guessed backend fields.

### Phase 1 — Replace mock authentication

1. Add typed auth request, response, and session DTOs.
2. Replace the simulated `authService.login` with `apiClient`.
3. Implement secure session/token transport and refresh behavior, if supported.
4. Implement logout and session cleanup.
5. Add current-user loading and expired-session handling.
6. Keep mock-role controls behind an explicit development-only switch and prevent them in production.
7. Update middleware/layout behavior so it does not imply security beyond UX.

**Exit criteria:** real login, logout, refresh/expiry, `401`, and `403` flows pass tests.

### Phase 2 — Shared application data foundation

1. Add typed API modules/adapters by domain.
2. Add reusable loading, error, empty, forbidden, and consent-required components.
3. Establish cache keys, invalidation, retry, timeout, and cancellation rules.
4. Add safe date/time and pagination utilities.
5. Add error telemetry using request IDs without sensitive payloads.
6. Verify browser and server calls use the correct URL in both deployment modes.

**Exit criteria:** one representative read and mutation flow works through the shared foundation.

### Phase 3 — Doctor portal

1. Implement patient search/list with backend authorization.
2. Implement patient summary and consent status.
3. Implement clinical record views with least-privilege data selection.
4. Implement mental-health telemetry charts only after the backend metric definitions are confirmed.
5. Add consent-required, no-results, unavailable, and stale-data states.
6. Add doctor navigation and translations.

**Exit criteria:** a synthetic doctor account can complete the approved patient-read workflow and cannot access an unauthorized patient.

### Phase 4 — Organization portal

1. Implement organization profile and context selection.
2. Implement staff listing, invitations, roles, and status changes.
3. Implement departments and federation/FHIR node status.
4. Add confirmation and audit feedback for mutations.
5. Add organization-specific authorization and translations.

**Exit criteria:** a synthetic organization admin can perform only the approved organization actions and sees backend validation failures clearly.

### Phase 5 — Admin portal

1. Implement audit event search with server-side filtering and pagination.
2. Implement platform/cluster health and metrics.
3. Implement user and organization administrative views.
4. Add MFA/security-status surfaces as backend capability becomes available.
5. Make high-impact actions explicit, confirmed, and auditable.

**Exit criteria:** admin views are read-only by default, mutations are permission-checked, and audit evidence is visible for supported actions.

### Phase 6 — Reliability, security, and accessibility hardening

1. Test token expiry, refresh races, duplicate requests, network failures, and backend degradation.
2. Test cross-role access, organization isolation, and consent denial.
3. Review logs, URLs, browser storage, error messages, and rendered HTML for data leakage.
4. Verify CSP/security headers, secure cookies, CORS, CSRF, and reverse-proxy behavior.
5. Test English/Urdu, RTL layouts, keyboard navigation, screen-reader labels, and responsive breakpoints.
6. Add rate-limit and retry-safe UX.

**Exit criteria:** security and accessibility checks pass with no sensitive data leakage in the client.

### Phase 7 — Deployment and operational readiness

1. Verify CI runs lint, typecheck, unit tests, build, and E2E checks.
2. Build and run the standalone Docker image as the non-root user.
3. Verify the shared `healthdastaan-net` path to the backend.
4. Verify staging environment variables and reverse-proxy routing.
5. Run smoke checks for the public pages, each portal, and locale switching.
6. Document rollback, migration coordination, health monitoring, and incident support using request IDs.

**Exit criteria:** staging deployment is reproducible, observable, and rollback-tested.

### Phase 8 — Professional authentication and portal implementation

1. Verify the authentication API catalog for practitioner register, verify contact, login, refresh, logout, current-user, forgot-password, and reset-password.
2. Add Zod schemas matching the backend DTOs exactly; trim strings and omit unsupported optional fields.
3. Implement a secure browser/session adapter using the backend’s approved cookie/token transport.
4. Replace the development-only mock login for the real patient flow while keeping mock roles isolated to local development.
5. Implement generic error messaging, rate-limit/lockout states, blocked-account sign-out, request-ID support, and refresh failure handling.
6. Add tests for successful practitioner/organization login, invalid credentials, verification, recovery, duplicate submission, lockout, blocked accounts, dynamic roles, logout, and refresh/revocation.

**Exit criteria:** a synthetic practitioner or organization administrator can register, verify, sign in, recover access, sign out, and re-authenticate without exposing credentials or account-existence information.

## 6. Definition of Done

The web client is ready for production only when:

- real authentication replaces all production mock behavior;
- every protected API request is backend-authorized;
- consent and organization boundaries are enforced by the backend and reflected in the UI;
- all live portal data uses typed adapters and shared error/loading patterns;
- English and Urdu flows are complete for shipped features;
- unit, contract/integration, E2E, typecheck, lint, build, and Docker checks pass;
- no secrets or sensitive patient data are exposed in browser storage, URLs, logs, or error screens; and
- deployment, monitoring, rollback, and backend contract versions are documented.

## 7. Immediate Next Step

Before implementing portal features, complete **Phase 0** against the backend repository. The first implementation PR should be the real authentication/session foundation plus contract tests; it should not mix in unrelated dashboard functionality.
