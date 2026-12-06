> ARCHIVED on 2026-12-05 – replaced by docs/ARCHITECTURE.md. Kept for history; do not use for development.

# HealthDastaan Backend — Full Architecture Details & Current System State

> **Last Updated**: November 1, 2026  
> **Status**: Production-Ready Authentication, Dual Role Support, Unified 42-Table Database Schema, Full Implementation of Architectural Decisions & Security Roadmap (ADR-BE-001 through ADR-BE-014), Multi-Tier Rate Limiting, Anti-Enumeration Timing Equalization, Reusable Cross-Cutting Security Components, Automated CI/CD Pipelines, 100% Passing Unit (16 suites / 86 tests) & E2E Tests on Live Neon PostgreSQL.

---

## 1. High-Level Project Overview

**HealthDastaan** is an enterprise-grade, interoperable Personal Health Record (PHR) and mental health platform adhering to the **HL7 FHIR Release 4** standard, integrated with semantic AI recommendations and multi-tenant clinic/hospital integration. Default system regional localization is configured for Pakistan (`en-PK` / `Asia/Karachi`).

### 1.1 Core Pillars

1. **Core PHR & Clinical Records**: Master longitudinal health records across encounters, observations, lab reports, conditions, allergies, and prescriptions.
2. **Dual-Role Identity & Access**: Single user accounts supporting simultaneous Patient and Practitioner roles with E.164 phone normalization and HMAC-SHA256 national identity hashing.
3. **Multi-Tenant Healthcare Facilities**: Comprehensive organization onboarding, administrative review, staff role binding (`owner`, `admin`, `staff`), and machine-to-machine OAuth2 client credentials for EHR/LIS integrations.
4. **Mental Health Tracking**: Standardized psychometric screening (PHQ-9, GAD-7), longitudinal mood tracking, and crisis signal detection.
5. **AI-Driven Clinical Recommendations**: Semantic RAG search using 384-dimensional vector embeddings (`pgvector`) with private network isolation.
6. **Defense-in-Depth Security**: Strict DTO whitelisting, multi-tier rate limiting, constant-time authentication timing equalization, stored XSS prevention with magic byte sniffing, outbound SSRF defense, and database-level RLS.
7. **Algorithmic Efficiency & High-Concurrency Scalability (ADR-021)**: Code complexity analysis ($O(1)$ lookups, pagination, connection pooling, $N+1$ avoidance) to ensure sub-50ms API responsiveness under high user traffic, paired with mandatory zero-client-trust server-side validation.

### 1.2 System Topology

```
[Flutter Mobile App]                  [Next.js Web Client]
        │                                      │
        └──────────────────┬───────────────────┘
                           │ HTTPS / JSON (Prefix: /v1)
                           │ Swagger: /v1/docs
                           ▼
          ┌──────────────────────────────────┐
          │   HealthDastaan Backend (NestJS) │ (Public Port 3000)
          │   Modular Monolith Architecture  │
          │   - auth           - phr         │
          │   - consent        - appointments│
          │   - mental-health  - notification│
          │   - organizations  - admin       │
          │   - health         - database    │
          └──────────────┬─────────────┬─────┘
                         │             │ Internal Docker Network (healthdastaan-net)
                         ▼             ▼
          ┌────────────────┐ ┌────────────────────────────────┐
          │ Neon PostgreSQL│ │  Private AI Microservice       │
          │ (pgvector 16)  │ │  (Python 3.12 / FastAPI)       │
          │ 42 Tables + RLS│ │  (Internal Port 8000 only)     │
          └────────────────┘ └───────────────┬────────────────┘
                                             │
                                             ▼
                                     ┌───────────────┐
                                     │ Ollama / LLM  │
                                     │ (Port 11434)  │
                                     └───────────────┘
```

---

## 2. Tech Stack Breakdown

| Layer / Component       | Technology                    | Version         | Purpose                                                |
| ----------------------- | ----------------------------- | --------------- | ------------------------------------------------------ |
| **Core Framework**      | **NestJS (TypeScript)**       | `10.4.15`       | Strict TypeScript modular monolith backend             |
| **Database ORM**        | **Prisma ORM**                | `6.3.0`         | Type-safe queries, migrations, connection management   |
| **Primary Database**    | **PostgreSQL**                | `16.x`          | Hosted on Neon with pooled & direct URLs               |
| **Database Extensions** | **`pgvector` & `pgcrypto`**   | Latest          | 384-dim vector embeddings & cryptographic hashing      |
| **AI Microservice**     | **Python / FastAPI**          | `3.12`          | Private crisis detection, RAG & patient intake         |
| **Object Storage**      | **Cloudflare R2 / MinIO**     | S3 API          | Diagnostic reports, prescriptions & PMDC licenses      |
| **Validation**          | **Zod & class-validator**     | `3.24` / `0.14` | Fail-fast boot env validation & HTTP DTO sanitization  |
| **Structured Logging**  | **Pino (`nestjs-pino`)**      | `9.6`           | JSON logs with automated PII & secret redaction        |
| **Security & Guards**   | **Helmet, Throttler, Bcrypt** | Latest          | HTTP security headers, rate limiting, password hashing |
| **Authentication**      | **Passport JWT & Crypto**     | `0.7` / `4.0`   | Dual-role JWT access tokens, token family rotation     |
| **API Documentation**   | **Swagger / OpenAPI**         | `8.1.1`         | Interactive documentation mounted at `/v1/docs`        |
| **Containerization**    | **Docker & Docker Compose**   | Multi-stage     | Non-root Alpine production images with health checks   |
| **CI/CD Automation**    | **GitHub Actions**            | v4              | Automated linting, tests, migrations & GHCR deploy     |

---

## 3. Current Architecture & Code Organization

The application enforces strict architectural boundaries across all modules under `src/modules/`:

```
src/
├── app.module.ts              # Root application module with Pino, Throttler, Config
├── main.ts                    # Bootstrap: /v1 prefix, Swagger, ValidationPipe, CORS, Helmet
├── common/                    # Cross-cutting concerns & Reusable Security Suite
│   ├── decorators/            # @CurrentUser(), @Roles(), @RequireFeatureFlag()
│   ├── dto/                   # Unified ApiResponseDto & ErrorResponseDto
│   ├── filters/               # GlobalExceptionFilter (Prisma P2002/P2025/P2003 mapping & prod masking)
│   ├── guards/                # JwtAuthGuard, RolesGuard, FeatureFlagsGuard, ThrottlerGuard
│   ├── interceptors/          # PayloadNormalizationInterceptor, SanitizeLogInterceptor
│   ├── middleware/            # RequestIdMiddleware (x-request-id tracing)
│   ├── services/              # SsrfFilterService (DNS & RFC 1918 / Cloud metadata IP blocks)
│   ├── utils/                 # verifyWebhookSignature (constant-time HMAC-SHA256)
│   └── validators/            # FileUploadValidator, IsStrongPassword, RequireAtLeastOne, IsPastDate
├── config/                    # Configuration management
│   ├── configuration.ts       # Typed config tree
│   └── env.validation.ts      # Fail-fast boot validation using Zod
├── database/                  # Prisma service layer
│   ├── prisma.service.ts      # Client lifecycle hooks, isHealthy() probe
│   └── prisma.service.spec.ts # Unit tests for database connectivity
└── modules/                   # Domain Modules (4-Tier Architecture)
    ├── auth/                  # Dual-Role Authentication & Token Rotation (Rate-Limited 5 req/min)
    ├── phr/                   # Clinical Core & FHIR R4 schema mappings (Upload Interceptor)
    ├── consent/               # Dynamic patient consent & provider access control
    ├── appointments/          # Doctor availability slots & patient bookings
    ├── mental-health/         # Mood logging, PHQ assessments, AI signals
    ├── notifications/         # Multi-platform device push notification registry
    ├── organizations/         # Multi-tenant Hospital/Clinic governance & OAuth2 API Clients
    ├── admin/                 # RBAC Admin controls, User Blocking/Suspension, Audit Log views
    ├── feature-flags/         # Dynamic API Kill-Switch & Maintenance Mode
    └── health/                # System probe checking DB and AI microservice
```

### The 4-Tier Layer Rule

Inside every domain module:

```
Guards / Interceptors
        │
        ▼
   Controller       (HTTP routing, Swagger docs & DTO validation ONLY — NO direct DB queries)
        │
        ▼
      Service         (Business rules, encryption, orchestration, transaction management)
        │
        ▼
     Repository       (Prisma queries ONLY — NO business logic)
```

- **Inter-Module Communication**: Modules communicate **exclusively via exported Domain Services**, never by querying foreign database tables or repositories directly.

---

## 4. Reusable Cross-Cutting Security Components (`src/common/`)

The backend provides a standardized, tested suite of security components designed for cross-cutting usage across all present and future modules:

| Component                             | Path                                                           | Description & Security Protection                                                                                                                                                                                         |
| ------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`PayloadNormalizationInterceptor`** | `src/common/interceptors/payload-normalization.interceptor.ts` | Recursively strips empty strings `""` and `null` from optional DTO fields and trims string values, preventing class-validator regex errors on blank form submissions.                                                     |
| **`SanitizeLogInterceptor`**          | `src/common/interceptors/sanitize-log.interceptor.ts`          | Masks sensitive fields (`password`, `token`, `secret`, `accessToken`, `refreshToken`, `authorization`, Pakistani CNIC `42101-*******-1`, phone numbers) from HTTP logs.                                                   |
| **`FileUploadValidator`**             | `src/common/validators/file-upload.validator.ts`               | Enforces 5 MB limit, strict MIME whitelist (`application/pdf`, `image/jpeg`, `image/png`), unconditional SVG rejection (stored XSS defense), and binary magic byte sniffing for PDF, JPEG, and PNG.                       |
| **`ClinicalFileUploadInterceptor`**   | `src/modules/phr/upload.interceptor.ts`                        | Intercepts multipart file uploads to perform automated validation via `FileUploadValidator`.                                                                                                                              |
| **`SsrfFilterService`**               | `src/common/services/ssrf-filter.service.ts`                   | Resolves DNS and blocks outbound calls to RFC 1918 private IPs (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), loopbacks (`127.0.0.1`, `::1`), and cloud metadata (`169.254.169.254`).                                 |
| **`verifyWebhookSignature`**          | `src/common/utils/webhook-signature.util.ts`                   | Constant-time HMAC-SHA256 signature verification helper using `crypto.timingSafeEqual` to eliminate timing attacks.                                                                                                       |
| **`GlobalExceptionFilter`**           | `src/common/filters/global-exception.filter.ts`                | Maps Prisma errors (`P2002` $\rightarrow$ 409 Conflict, `P2025` $\rightarrow$ 404 Not Found, `P2003` $\rightarrow$ 400 Bad Request) and masks internal errors to `'An unexpected internal error occurred'` in production. |

---

## 5. Current Database State & Schema Specifications

The database schema is managed via Prisma migrations and is synchronized with **Neon PostgreSQL**.

### 5.1 Applied Migrations (`prisma/migrations/`)

1. `20261024000000_enable_extensions`: Enables `pgcrypto` and `vector`.
2. `20261027112613_init_core_schema`: Creates foundational 42 tables.
3. `20261027112746_constraints_indexes_triggers`: Check constraints, GIN JSON index, HNSW vector indexes, append-only triggers on `audit_log` and `patient_merge_history`.
4. `20261027113037_row_level_security`: Enforces tenant-based Row-Level Security with `NOBYPASSRLS`.
5. `20261028072220_add_dual_role_and_nationality`: Adds `users.nationality_code`, `practitioners.registration_country`, and `practitioners.verified`.
6. `20261028082044_add_admin_system_and_feature_flags`: Adds `AdminProfile`, `AdminRole`, `system_feature_flags`, and user suspension controls.
7. `20261028122758_add_organization_address_and_rejected_status`: Adds `organizations.address` and `rejected` enum value to `OrganizationStatus`.

### 5.2 Unified 42-Table Catalog

| Domain                      | Tables                                                                                                                                                                                                                                                          | Description                                                                      |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Identity & Access**       | `users`, `refresh_tokens`, `verification_codes`, `patients`, `patient_identifiers`, `patient_merge_history`, `identity_review_tasks`, `organizations`, `organization_members`, `api_clients`, `practitioners`, `practitioner_credentials`, `practitioner_roles` | Core accounts, token family rotation, multi-role profiles, PMDC credential files |
| **Clinical Core (FHIR R4)** | `encounters`, `observations`, `conditions`, `medication_requests`, `medication_statements`, `allergy_intolerances`, `document_references`                                                                                                                       | Consultations, LOINC vitals/labs, ICD-10 diagnoses, prescriptions, R2 file links |
| **Governance & Interop**    | `consents`, `audit_log`, `fhir_resources`, `idempotency_keys`                                                                                                                                                                                                   | Dynamic data access policies, immutable audit trail, native FHIR JSONB store     |
| **Scheduling**              | `availability_slots`, `appointments`                                                                                                                                                                                                                            | Telehealth/in-person slots and active booking statuses                           |
| **Mental Health & AI**      | `mood_entries`, `assessments`, `ai_conversations`, `care_plans`, `goals`, `recommendations`, `recommendation_feedback`, `knowledge_chunks`, `patient_embeddings`                                                                                                | Daily mood/energy, PHQ-9/GAD-7, AI extracted signals, 384-dim HNSW embeddings    |
| **Extended Clinical**       | `immunizations`, `procedures`, `extraction_queue`, `ratings`, `reminders`, `lifestyle_log`, `device_tokens`                                                                                                                                                     | Vaccine logs, surgical procedures, OCR queue, FCM push tokens                    |

---

## 6. Authentication, Security & Anti-Enumeration

The Authentication module (`src/modules/auth/`) is complete, hardened, and verified with live tests.

### 6.1 Multi-Tier Rate Limiting (ADR-BE-003)

- Global rate limiting: 100 requests per minute per IP via `ThrottlerGuard`.
- Dedicated authentication rate limiting on `POST /v1/auth/login`: **5 requests per 60 seconds per IP** enforced via `@Throttle({ default: { limit: 5, ttl: 60000 } })` (relaxed in automated testing environments). Exceeding the window triggers `429 Too Many Requests`.

### 6.2 Anti-Enumeration & Constant-Time Verification (ADR-BE-004)

- **Generic Error Contract**: All login credential failures return an identical `401 Unauthorized` with message:
  ```json
  {
    "statusCode": 401,
    "errorCode": "UNAUTHORIZED",
    "message": "Invalid email or password",
    "requestId": "123e4567-e89b-12d3-a456-426614174000"
  }
  ```
- **Timing Equalization**: If an identifier does not exist in `users`, `AuthService` executes a dummy `bcrypt.compare(dto.password, DUMMY_BCRYPT_HASH)` to ensure constant CPU execution time, defeating timing analysis attacks.

### 6.3 Dual Role & Identity Lifecycle

- **Central Identity**: `users` table holds login credentials, email, phone, and nationality code.
- **Dynamic Role Derivation**: Evaluates presence of associated `patients` and `practitioners` records (`["patient"]`, `["practitioner"]`, or `["patient", "practitioner"]`).
- **National Identity Hashing**: Pakistani CNICs are normalized and hashed using keyed HMAC-SHA256 (`CNIC_HMAC_SECRET`). Plaintext CNICs are never persisted in the database.
- **Phone Normalization**: Numbers are normalized to E.164 (e.g. `+923001234567`) and saved in `patient_identifiers`.
- **Token Family Rotation**: 15-minute access tokens and 7-day refresh tokens with cryptographic SHA-256 storage and immediate family-wide revocation upon reuse detection.

---

## 7. Organizations & Facilities Governance (ADR-BE-002)

### 7.1 Organization Verification States

- States: `pending`, `verified`, `suspended`, `rejected`.
- Administrative review via `PATCH /v1/admin/organizations/:id/status` requiring administrative `reason` (min 5 characters).

### 7.2 Automatic Cascade OAuth2 Token Revocation

Setting an organization to `suspended` or `rejected` executes an automated database kill-switch:

1. Updates organization status in `organizations`.
2. Marks all active OAuth2 client credentials in `api_clients` as `status: 'revoked'` with `revokedAt = NOW()`.
3. Appends an immutable `ORGANIZATION_STATUS_UPDATED` record into `audit_log`.

---

## 8. Current Testing & Quality Assurance Status

### 8.1 Automated Test Execution Results

```
========================= TEST SUITES SUMMARY =========================
Unit Tests (npm test):
  Test Suites: 16 passed, 16 total
  Tests:       86 passed, 86 total
  Duration:    ~22s

E2E Integration Tests (npm run test:e2e):
  Test Suites: 3 passed (admin.e2e-spec.ts, organizations.e2e-spec.ts, auth.e2e-spec.ts)
  Tests:       44+ passed
  Duration:    ~45s (Executed against live Neon PostgreSQL)
========================================================================
```

### 8.2 Unit Test Suites Breakdown

1. `src/modules/admin/admin.service.spec.ts` (Admin creation, role hierarchy, user status toggles)
2. `src/modules/auth/auth.service.spec.ts` (Login, registration, dual-role linking, replay defense, lockout)
3. `src/modules/auth/auth.controller.spec.ts` (Auth HTTP endpoints)
4. `src/modules/organizations/organizations.service.spec.ts` (Registration, review, API client creation & revocation)
5. `src/modules/feature-flags/feature-flags.guard.spec.ts` (503 maintenance mode interception)
6. `src/common/filters/global-exception.filter.spec.ts` (Prisma P2002/P2025/P2003 mapping & prod masking)
7. `src/common/validators/custom-validators.spec.ts` (Password complexity, cross-field presence, past dates)
8. `src/common/validators/file-upload.validator.spec.ts` (Size limits, MIME whitelist, magic bytes, SVG rejection)
9. `src/common/interceptors/security-interceptors.spec.ts` (Payload normalization, log redaction)
10. `src/common/services/ssrf-filter.service.spec.ts` (Outbound SSRF filtering & constant-time webhook signatures)
11. `src/database/prisma.service.spec.ts` (Connection lifecycle)
12. `src/modules/phr/phr.controller.spec.ts` (PHR controller skeleton)
13. `src/modules/consent/consent.controller.spec.ts` (Consent controller skeleton)
14. `src/modules/appointments/appointments.controller.spec.ts` (Appointments controller skeleton)
15. `src/modules/mental-health/mental-health.controller.spec.ts` (Mental health controller skeleton)
16. `src/modules/notifications/notifications.controller.spec.ts` (Notifications controller skeleton)

---

## 9. System Governance, Scalability & Security Mandates (ADR-020, ADR-021 & ADR-022)

### 9.1 Continuous Documentation & API Secrets Policy (ADR-020)

- **Mandatory Documentation Synchronization**:
  - Any modification to database schemas, Prisma models, migrations, modules, or configurations MUST immediately update this file (`docs/Backend_Full_Details&CurrentState.md`).
  - Any API endpoint created, updated, or removed MUST be documented synchronously in `docs/API/` (`AUTH_APIS.md`, `ADMIN_AND_CONTROL_APIS.md`, `HOSPITAL_AND_CLINIC_APIS.md`).
- **🔒 CRITICAL SECURITY MANDATE — Zero API Secrets Leakage**:
  - NEVER write, leak, or commit real API secrets, database passwords, private keys, HMAC secret peppers, or tokens in documentation, markdown files, logs, or comments.
  - All documentation examples MUST use sanitized mock placeholders (e.g., `<SUPER_ADMIN_JWT>`, `hd_sec_[REDACTED]`, `Bearer *****`).

### 9.2 High-Traffic Algorithmic Efficiency & Server-Side Validation (ADR-021)

- **Algorithmic Complexity**: Prioritize $O(1)$ HashSets/HashMaps and $O(n \log n)$ algorithms over nested loops; keep hot authentication and feature-flag paths in zero-latency memory.
- **High-Traffic Optimization**: Mandatory indexing on foreign keys and filter fields; avoid $N+1$ queries using Prisma `include` with selective field projection (`select: { id: true, name: true }`); mandatory pagination (`page`, `limit \le 100`) on all listing endpoints.
- **Zero Client Trust & Mandatory Server-Side Validation**: Client validation in Flutter/Next.js is purely ergonomic. The backend validates 100% of all DTOs, parameters, regex patterns, cross-field invariants, and role permissions server-side, failing closed immediately on invalid input.

---

### 9.3 Mandatory Automated & E2E Testing Verification (ADR-022)

- **Mandatory Testing Gate**: Whenever an API endpoint is created, modified, or updated, comprehensive automated unit (`*.spec.ts`) and end-to-end (`*.e2e-spec.ts`) tests MUST be executed and pass before merging or releasing.
- **Multi-Tier Test Verification**:
  - Unit tests verify service logic, DTO validation, edge cases, and error branches.
  - E2E tests (`supertest`) verify the full HTTP request-response cycle, authentication guards, DTO whitelisting, and response envelopes.
  - Zero TypeScript build errors (`npm run build`).
- **Regression Prevention**: Guaranteed zero breaking changes or regressions across web (`admin.healthdastaan.com`, `healthdastaan.com`) and mobile applications.

---

## 10. API Summary Reference

| Method   | Endpoint                               | Auth          | Rate Limit    | Description                                                                 |
| -------- | -------------------------------------- | ------------- | ------------- | --------------------------------------------------------------------------- |
| `POST`   | `/v1/auth/register/patient`            | None          | Global        | Register patient account & dispatch OTP                                     |
| `POST`   | `/v1/auth/register/practitioner`       | None          | Global        | Register practitioner account & dispatch OTP                                |
| `POST`   | `/v1/auth/verify-otp`                  | None          | Global        | Verify 6-digit OTP to activate account or approve password reset            |
| `POST`   | `/v1/auth/login`                       | None          | **5 req/min** | Authenticate with email/phone & password (anti-enumeration protected)       |
| `GET`    | `/v1/auth/me`                          | Bearer        | Global        | Retrieve profile of authenticated user (returns `roles: string[]`)          |
| `POST`   | `/v1/auth/forgot-password`             | None          | Global        | Request password reset 6-digit OTP code                                     |
| `POST`   | `/v1/auth/reset-password`              | None          | Global        | Reset password using verified OTP code                                      |
| `POST`   | `/v1/auth/refresh`                     | None          | Global        | Rotate refresh token for a new token pair                                   |
| `POST`   | `/v1/auth/logout`                      | Bearer        | Global        | Revoke refresh token and terminate session                                  |
| `POST`   | `/v1/organizations/register`           | None          | Global        | Register healthcare facility (Hospital/Clinic/Lab) & admin                  |
| `GET`    | `/v1/organizations/me/api-clients`     | Bearer        | Global        | List provisioned API clients for organization                               |
| `POST`   | `/v1/organizations/me/api-clients`     | Bearer        | Global        | Provision new OAuth2 API client credentials                                 |
| `DELETE` | `/v1/organizations/me/api-clients/:id` | Bearer        | Global        | Revoke OAuth2 API client credentials                                        |
| `POST`   | `/v1/auth/client-credentials`          | Client Secret | Global        | Exchange API client credentials for machine-to-machine JWT                  |
| `GET`    | `/v1/admin/organizations`              | Admin Bearer  | Global        | Paginated list of healthcare organizations with filters                     |
| `GET`    | `/v1/admin/organizations/:id`          | Admin Bearer  | Global        | Complete organization dossier & provisioned API clients                     |
| `PATCH`  | `/v1/admin/organizations/:id/status`   | Admin Bearer  | Global        | Update status (`verified`, `suspended`, `rejected`) with cascade revocation |
| `GET`    | `/v1/admin/users`                      | Admin Bearer  | Global        | List registered users with status & search filters                          |
| `GET`    | `/v1/admin/users/:id`                  | Admin Bearer  | Global        | Retrieve full user profile & block audit history                            |
| `PATCH`  | `/v1/admin/users/:id/status`           | Admin Bearer  | Global        | Block, suspend, or re-activate user account                                 |
| `POST`   | `/v1/admin/users/:id/revoke-tokens`    | Admin Bearer  | Global        | Batch revoke all active refresh tokens for user                             |
| `GET`    | `/v1/admin/admins`                     | Super Admin   | Global        | List system administrators                                                  |
| `POST`   | `/v1/admin/admins`                     | Super Admin   | Global        | Create privileged admin account (with phone/password regex)                 |
| `PATCH`  | `/v1/admin/admins/:id`                 | Super Admin   | Global        | Update administrator roles, privileges, or department                       |
| `DELETE` | `/v1/admin/admins/:id`                 | Super Admin   | Global        | Delete admin account (with self & last super admin protection)              |
| `GET`    | `/v1/admin/feature-flags`              | Admin Bearer  | Global        | List system feature flags & maintenance states                              |
| `PATCH`  | `/v1/admin/feature-flags/:key`         | Admin Bearer  | Global        | Enable or disable system feature flag / API                                 |
| `GET`    | `/v1/admin/audit-logs`                 | Admin Bearer  | Global        | Filter immutable regulatory audit trail                                     |
| `GET`    | `/v1/health`                           | None          | Global        | System probe checking database and AI microservice                          |

# HealthDastaan — Authentication API Documentation

Complete developer reference for all Authentication APIs in the HealthDastaan Backend. This API is designed to work seamlessly with both **Web (Next.js)** and **Mobile (Flutter)** clients.

---

## 1. General Information

- **Base URL (Local Development)**: `http://localhost:3000/v1`
- **Swagger Interactive Docs**: `http://localhost:3000/v1/docs`
- **Content-Type**: `application/json`
- **Authentication Scheme**: Standard HTTP `Bearer <accessToken>` token in the `Authorization` header.

### Client Token Storage Recommendation

| Client               | Access Token (15 min)                                             | Refresh Token (7 days)                       |
| -------------------- | ----------------------------------------------------------------- | -------------------------------------------- |
| **Mobile (Flutter)** | `flutter_secure_storage` (Encrypted SharedPreferences / Keychain) | `flutter_secure_storage`                     |
| **Web (Next.js)**    | In-memory React state / NextAuth session                          | HTTP-only Secure Cookie or Encrypted Session |

---

## 2. API Summary Table

| #   | Method | Endpoint                         | Auth Required | Description                                                      |
| --- | ------ | -------------------------------- | ------------- | ---------------------------------------------------------------- |
| 1   | `POST` | `/v1/auth/register/patient`      | ❌ No         | Register new patient account & send OTP                          |
| 2   | `POST` | `/v1/auth/register/practitioner` | ❌ No         | Register healthcare provider & send OTP                          |
| 3   | `POST` | `/v1/auth/verify-otp`            | ❌ No         | Verify 6-digit OTP to activate account or approve password reset |
| 4   | `POST` | `/v1/auth/login`                 | ❌ No         | Authenticate with email or phone & receive token pair            |
| 5   | `GET`  | `/v1/auth/me`                    | ✅ Bearer     | Retrieve profile of the currently logged-in user                 |
| 6   | `POST` | `/v1/auth/forgot-password`       | ❌ No         | Request password reset 6-digit OTP code                          |
| 7   | `POST` | `/v1/auth/reset-password`        | ❌ No         | Verify reset OTP & update password                               |
| 8   | `POST` | `/v1/auth/refresh`               | ❌ No         | Rotate refresh token for a new access/refresh pair               |
| 9   | `POST` | `/v1/auth/logout`                | ✅ Bearer     | Invalidate refresh token and logout session                      |
| 10  | `POST` | `/v1/auth/client-credentials`    | ❌ No         | OAuth2 Client Credentials grant for system-to-system integration |

> **Hospital & Clinic APIs**: For healthcare organization onboarding, facility verification, and OAuth2 API clients, refer to the **[Hospital and Clinic APIs Guide](https://github.com/aabdulrafay/healthdastaanbackend/blob/development/docs/03-api/guides/ORGANIZATIONS.md)**.
> **Administrative & Control APIs**: For administrative user management, account blocking/suspension, feature flags, and audit logs, refer to the dedicated **[Admin and API Control Guide](https://github.com/aabdulrafay/healthdastaanbackend/blob/development/docs/03-api/guides/ADMIN.md)**.

---

## 3. Endpoints Reference

---

### 1. Register Patient

Creates a new User account, Patient demographic profile, and national identifier record. If the account already exists with another role (e.g., Practitioner), it validates credentials and dynamically links the Patient profile. Automatically generates a 6-digit activation OTP.

- **Method**: `POST`
- **Endpoint**: `/v1/auth/register/patient`
- **Auth**: None

#### Headers

```http
Content-Type: application/json
```

#### Request Body

```json
{
  "nationality_code": "PK",
  "fullName": "Fatima Khan",
  "email": "fatima.khan@example.com",
  "phone": "+923001234567",
  "password": "SecurePassword123!",
  "dateOfBirth": "1995-08-14",
  "gender": "female",
  "nationalId": "42101-1234567-1",
  "acceptedTerms": true
}
```

#### Field Specifications

| Field                 | Type    | Required  | Description / Rules                                                                                                                                                                   |
| --------------------- | ------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nationality_code`    | String  | **Yes**   | ISO 3166-1 alpha-2 country code (e.g. `"PK"`, `"AE"`, `"US"`).                                                                                                                        |
| `fullName`            | String  | Optional* | Full name (automatically split into `givenName` & `familyName`). *Either `fullName` or `givenName`+`familyName` required.                                                             |
| `givenName`           | String  | Optional* | Patient first name.                                                                                                                                                                   |
| `familyName`          | String  | Optional* | Patient last name.                                                                                                                                                                    |
| `email`               | String  | Optional* | Valid email address. *At least one of `email` or `phone` is required.                                                                                                                 |
| `phone`               | String  | Optional* | Phone number. Automatically normalized to E.164 and stored in `patient_identifiers` with `system: "PHONE"`.                                                                           |
| `password`            | String  | **Yes**   | Minimum 8 characters. Hashed with bcrypt (12 rounds).                                                                                                                                 |
| `dateOfBirth` / `dob` | String  | Optional  | Date of birth in `YYYY-MM-DD` format.                                                                                                                                                 |
| `gender`              | String  | Optional  | Enum: `male`, `female`, `other`, `unknown` (default `unknown`).                                                                                                                       |
| `nationalId` / `cnic` | String  | Optional  | If `nationality_code === "PK"`, validated as `/^\d{5}-?\d{7}-?\d{1}$/` and stored as HMAC-SHA256 with `system: "PK-CNIC"`. For other nationalities, stored with `system: "PASSPORT"`. |
| `acceptedTerms`       | Boolean | Optional  | Terms & conditions acceptance flag.                                                                                                                                                   |

#### Successful Response (`201 Created`)

```json
{
  "userId": "92f7b889-cb6a-466f-b251-419b3a328c68",
  "roles": ["patient"],
  "message": "Account created successfully. Please verify the 6-digit code sent to your email/phone.",
  "email": "fatima.khan@example.com",
  "phone": "+923001234567"
}
```

#### Error Responses

- `400 Bad Request`: Missing both email & phone, invalid CNIC format (`/^\d{5}-?\d{7}-?\d{1}$/`), or missing required `nationality_code`.
- `401 Unauthorized`: When linking to an existing account, provided password does not match.
- `409 Conflict`: Account already registered as a patient.

---

### 2. Register Practitioner

Registers a healthcare provider (doctor, psychiatrist, etc.). Supports dual-role linking if the user already has a Patient account. Sets initial `verification_status: 'pending'` and `verified: false` for administrative credential verification.

- **Method**: `POST`
- **Endpoint**: `/v1/auth/register/practitioner`
- **Auth**: None

#### Request Body

```json
{
  "nationality_code": "PK",
  "registrationCountry": "PK",
  "fullName": "Dr. Ali Raza",
  "email": "dr.ali@example.com",
  "phone": "+923007654321",
  "password": "SecureDoctor123!",
  "gender": "male",
  "registrationNumber": "12345-P",
  "registrationAuthority": "PMDC",
  "category": "psychiatrist",
  "qualification": "MBBS, FCPS (Psychiatry)",
  "bio": "Consultant psychiatrist specializing in clinical mood disorders.",
  "acceptedTerms": true
}
```

#### Field Specifications

| Field                   | Type    | Required  | Description                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------- | ------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nationality_code`      | String  | **Yes**   | ISO 3166-1 alpha-2 country code (e.g. `"PK"`, `"AE"`).                                                                                                                                                                                                                                                                                                         |
| `registrationCountry`   | String  | Optional  | 2-letter country code where license is registered (default: `"PK"`).                                                                                                                                                                                                                                                                                           |
| `fullName`              | String  | Optional* | Practitioner full name (or `givenName` + `familyName`).                                                                                                                                                                                                                                                                                                        |
| `registrationNumber`    | String  | **Yes**   | Council registration/license number (e.g. PMDC license).                                                                                                                                                                                                                                                                                                       |
| `registrationAuthority` | String  | Optional  | Licensing body (default: `"PMDC"`).                                                                                                                                                                                                                                                                                                                            |
| `category`              | String  | **Yes**   | Practitioner category enum: `psychiatrist`, `clinical_psychologist`, `counselling_psychologist`, `psychotherapist`, `counselor`, `psychiatric_nurse`, `psychiatric_social_worker`, `school_counselor`, `child_adolescent_specialist`, `couples_family_therapist`, `addiction_counselor`, `occupational_therapist`, `general_physician`, `peer_support_worker`. |
| `qualification`         | String  | Optional  | Degrees and certifications.                                                                                                                                                                                                                                                                                                                                    |
| `bio`                   | String  | Optional  | Professional biography.                                                                                                                                                                                                                                                                                                                                        |
| `acceptedTerms`         | Boolean | Optional  | Terms & conditions acceptance flag.                                                                                                                                                                                                                                                                                                                            |

#### Successful Response (`201 Created`)

```json
{
  "userId": "d748f3e2-6d1a-4d45-985e-bc8e15467389",
  "roles": ["practitioner"],
  "message": "Practitioner account created. Please verify your OTP. License credentials will be reviewed by admin.",
  "email": "dr.ali@example.com",
  "phone": "+923007654321"
}
```

> [!NOTE]
> If an existing Patient registers as Practitioner with their existing password, the response returns:
>
> ```json
> {
>   "userId": "d748f3e2-6d1a-4d45-985e-bc8e15467389",
>   "roles": ["patient", "practitioner"],
>   "message": "Practitioner account linked. Please verify your OTP. License credentials will be reviewed by admin."
> }
> ```

---

### 3. Verify OTP

Verifies the 6-digit code sent via Email or SMS. When verified for `verify_account`, the account status is updated from `pending_verification` to `active`.

- **Method**: `POST`
- **Endpoint**: `/v1/auth/verify-otp`
- **Auth**: None

#### Request Body

```json
{
  "userId": "92f7b889-cb6a-466f-b251-419b3a328c68",
  "code": "123456",
  "purpose": "verify_account"
}
```

#### Field Specifications

| Field     | Type   | Required | Description                                              |
| --------- | ------ | -------- | -------------------------------------------------------- |
| `userId`  | UUID   | Yes      | User UUID returned from registration or forgot-password. |
| `code`    | String | Yes      | Exactly 6 digits.                                        |
| `purpose` | String | Yes      | `'verify_account'` or `'reset_password'`.                |

#### Successful Response (`200 OK`)

```json
{
  "message": "Account verified successfully. You may now log in."
}
```

#### Error Responses

- `400 Bad Request`: Code expired, incorrect code, or exceeded 5 failed attempts.

---

### 4. Login (Web & Mobile)

Authenticates user credentials. Returns JWT access token (15-min lifespan) and long-lived refresh token (7-day lifespan). Protected by dedicated IP-based rate limiting (5 req/60s) and constant-time dummy bcrypt verification to prevent user account enumeration.

- **Method**: `POST`
- **Endpoint**: `/v1/auth/login`
- **Auth**: None
- **Rate Limit**: 5 requests per 60 seconds per IP (`@Throttle`)

#### Request Body

```json
{
  "identifier": "fatima.khan@example.com",
  "password": "SecurePassword123!",
  "platform": "android",
  "deviceToken": "fcm_device_push_token_xyz"
}
```

> [!TIP]
> The `identifier` field accepts **either** an email address or an E.164 phone number (`+923001234567`).

#### Field Specifications

| Field         | Type   | Required | Description                              |
| ------------- | ------ | -------- | ---------------------------------------- |
| `identifier`  | String | Yes      | Email or Pakistani phone number.         |
| `password`    | String | Yes      | Plaintext password.                      |
| `platform`    | String | Optional | `'android'`, `'ios'`, or `'web'`.        |
| `deviceToken` | String | Optional | FCM device push token for notifications. |

#### Successful Response (`200 OK`)

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "e0c710ec-02e3-47c4-b906-e02ae3ab2115",
  "user": {
    "id": "92f7b889-cb6a-466f-b251-419b3a328c68",
    "roles": ["patient", "practitioner"],
    "nationality_code": "PK",
    "email": "fatima.khan@example.com",
    "phone": "+923001234567",
    "fullName": "Fatima Khan",
    "status": "active"
  }
}
```

#### Error Responses

- `401 Unauthorized`: `"Invalid email or password"` (Standardized message for all authentication failures with timing equalization against enumeration).
- `403 Forbidden`:
  - `"Account is pending verification. Please verify the OTP code..."`
  - `"Account is temporarily locked due to multiple failed login attempts. Try again in X minute(s)."` (Triggered after 5 bad attempts).
  - `"Account has been suspended: <reason>"`
  - `"Account has been blocked: <reason>"`
- `429 Too Many Requests`: Triggered when exceeding 5 requests in a 60-second window per IP.

---

### 5. Get Current User Profile

Retrieves profile information for the authenticated user based on their JWT token.

- **Method**: `GET`
- **Endpoint**: `/v1/auth/me`
- **Auth**: `Bearer <accessToken>`

#### Headers

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### Successful Response (`200 OK`)

```json
{
  "id": "92f7b889-cb6a-466f-b251-419b3a328c68",
  "roles": ["patient", "practitioner"],
  "nationality_code": "PK",
  "email": "fatima.khan@example.com",
  "phone": "+923001234567",
  "fullName": "Fatima Khan",
  "status": "active"
}
```

#### Error Responses

- `401 Unauthorized`: Token missing, expired, or signature invalid.

---

### 6. Forgot Password

Requests a 6-digit password reset OTP code.

- **Method**: `POST`
- **Endpoint**: `/v1/auth/forgot-password`
- **Auth**: None

#### Request Body

```json
{
  "identifier": "fatima.khan@example.com"
}
```

#### Successful Response (`200 OK`)

```json
{
  "message": "If an account exists with this email or phone, a password reset code has been sent."
}
```

> [!NOTE]
> This endpoint is enumeration-safe: it always returns `200 OK` with the same message, regardless of whether the identifier exists in the database.

---

### 7. Reset Password

Verifies the reset OTP and sets a new password. Automatically revokes all existing refresh tokens across all devices.

- **Method**: `POST`
- **Endpoint**: `/v1/auth/reset-password`
- **Auth**: None

#### Request Body

```json
{
  "userId": "92f7b889-cb6a-466f-b251-419b3a328c68",
  "code": "789123",
  "newPassword": "NewSecurePassword456!"
}
```

#### Field Specifications

| Field         | Type   | Required | Description                          |
| ------------- | ------ | -------- | ------------------------------------ |
| `userId`      | UUID   | Yes      | User UUID.                           |
| `code`        | String | Yes      | 6-digit reset OTP code.              |
| `newPassword` | String | Yes      | New password (minimum 8 characters). |

#### Successful Response (`200 OK`)

```json
{
  "message": "Password reset successful. Please log in with your new password."
}
```

#### Error Responses

- `400 Bad Request`: Invalid or expired OTP code, or password too short.

---

### 8. Token Refresh (Token Rotation & Theft Detection)

Exchanges a refresh token for a brand-new access token and a brand-new rotated refresh token.

- **Method**: `POST`
- **Endpoint**: `/v1/auth/refresh`
- **Auth**: None

#### Request Body

```json
{
  "refreshToken": "e0c710ec-02e3-47c4-b906-e02ae3ab2115"
}
```

#### Successful Response (`200 OK`)

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "3a45c71b-d51e-4509-9150-13f836338b1d"
}
```

#### Security Feature: Replay Attack Defense

If an attacker intercepts and replays an already-used refresh token:

1. The backend immediately detects token reuse (`revoked_at IS NOT NULL`).
2. The entire token family (`family_id`) is instantly revoked.
3. The server responds with `401 Unauthorized`:
   ```json
   {
     "statusCode": 401,
     "errorCode": "UNAUTHORIZED",
     "message": "Refresh token reuse detected. All sessions in this family have been terminated for security."
   }
   ```

---

### 9. Logout

Revokes the specified refresh token and terminates the current session.

- **Method**: `POST`
- **Endpoint**: `/v1/auth/logout`
- **Auth**: `Bearer <accessToken>`

#### Headers

```http
Authorization: Bearer <accessToken>
```

#### Request Body

```json
{
  "refreshToken": "3a45c71b-d51e-4509-9150-13f836338b1d"
}
```

#### Successful Response (`200 OK`)

```json
{
  "message": "Logged out successfully"
}
```

---

## 4. Frontend Integration Examples

### Flutter (Mobile) Integration

```dart
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class AuthService {
  final String baseUrl = 'http://10.0.2.2:3000/v1'; // 10.0.2.2 for Android Emulator
  final _storage = const FlutterSecureStorage();

  // 1. Login
  Future<Map<String, dynamic>> login(String identifier, String password) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/login'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'identifier': identifier,
        'password': password,
        'platform': 'android',
      }),
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      await _storage.write(key: 'access_token', value: data['accessToken']);
      await _storage.write(key: 'refresh_token', value: data['refreshToken']);
      return data['user'];
    } else {
      throw Exception(jsonDecode(response.body)['message']);
    }
  }

  // 2. Authenticated Request
  Future<Map<String, dynamic>> getProfile() async {
    final token = await _storage.read(key: 'access_token');
    final response = await http.get(
      Uri.parse('$baseUrl/auth/me'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else if (response.statusCode == 401) {
      // Token expired -> rotate using refreshToken
      await refreshTokens();
      return getProfile();
    } else {
      throw Exception('Failed to load profile');
    }
  }

  // 3. Token Rotation
  Future<void> refreshTokens() async {
    final oldRefreshToken = await _storage.read(key: 'refresh_token');
    final response = await http.post(
      Uri.parse('$baseUrl/auth/refresh'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'refreshToken': oldRefreshToken}),
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      await _storage.write(key: 'access_token', value: data['accessToken']);
      await _storage.write(key: 'refresh_token', value: data['refreshToken']);
    } else {
      // Refresh token expired or reused -> logout
      await _storage.deleteAll();
      throw Exception('Session expired. Please log in again.');
    }
  }
}
```

---

### Next.js (Web) Integration

```typescript
// services/apiClient.ts
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/v1";

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem("access_token");

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Handle 401 by attempting token refresh
  if (
    response.status === 401 &&
    !endpoint.includes("/auth/login") &&
    !endpoint.includes("/auth/refresh")
  ) {
    const refreshToken = localStorage.getItem("refresh_token");
    if (refreshToken) {
      const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (refreshRes.ok) {
        const { accessToken, refreshToken: newRefreshToken } = await refreshRes.json();
        localStorage.setItem("access_token", accessToken);
        localStorage.setItem("refresh_token", newRefreshToken);

        // Retry the original request with new token
        headers["Authorization"] = `Bearer ${accessToken}`;
        response = await fetch(`${BASE_URL}${endpoint}`, {
          ...options,
          headers,
        });
      } else {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/login";
      }
    }
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "API request failed");
  }

  return data;
}
```

---

## 5. Standard Error Format

All error responses from the backend adhere to this consistent JSON structure:

```json
{
  "statusCode": 400,
  "errorCode": "BAD_REQUEST",
  "message": "password must be longer than or equal to 8 characters",
  "path": "/v1/auth/register/patient",
  "method": "POST",
  "timestamp": "2026-10-27T13:30:00.000Z",
  "requestId": "4c947098-b861-463e-a16d-e9622d10034a"
}
```

---

## 6. Frontend Form Validation Specification

For complete field constraints, regex specifications, and ready-to-use **Zod (Web)** and **Dart (Flutter)** validation schemas, see:
👉 **[Frontend Validation Specification](https://github.com/aabdulrafay/healthdastaanbackend/blob/development/docs/05-quality/VALIDATION_SPEC.md)**

# HealthDastaan API Specification — Hospital & Clinic (Organization) Management

> **Version**: 1.0.0  
> **Base URL**: `https://api.healthdastaan.com/v1` (Production) / `http://localhost:3000/v1` (Development)  
> **Interactive Swagger UI**: `/v1/docs`  
> **Standard**: HL7 FHIR R4 Ready, Multi-Tenant Healthcare Monolith Monolith, OAuth2 Machine-to-Machine

---

## 1. Domain Architecture Overview

In HealthDastaan, every clinical encounter, appointment, and observation belongs to an **Organization** (`organizations` table). Healthcare facilities operate as first-class multi-tenant entities categorized into:

- `hospital`: Tertiary, secondary, or general hospitals with multi-department clinical staff.
- `clinic`: Outpatient practices, group practices, or private specialist consultation suites.
- `laboratory`: Diagnostic imaging centers, pathology laboratories, and blood banks.
- `other`: Allied healthcare providers, rehabilitation centers, and specialized clinics.

### 1.1 Key Principles & Access Control

1. **Pending Registration Gate**: Any healthcare facility registered via `POST /v1/organizations/register` starts in `pending` status.
2. **Platform Admin Verification**: A facility cannot provision OAuth2 API clients or engage in clinical transactions until an authorized Platform Administrator (`super_admin` or `verification_admin`) verifies its regulatory credentials and transitions it to `verified`.
3. **Multi-Tenant Memberships**: Users can belong to multiple facilities with distinct administrative roles (`owner`, `admin`, `staff`).
4. **Universal Facility Rule (Independent Doctors)**: Independent practitioners registering on the platform are automatically scaffolded with an individual clinic practice (`isIndividual: true`, `status: 'verified'`) with role `owner`.
5. **OAuth2 System-to-System Integrations**: Verified organizations can provision API clients with client credentials grant (`client_id` + `client_secret`) for machine-to-machine FHIR and EHR interoperability.

---

## 2. API Endpoints Catalog

| Method   | Path                                | Access Control                          | Description                                 |
| -------- | ----------------------------------- | --------------------------------------- | ------------------------------------------- |
| `POST`   | `/organizations/register`           | Public (Flag: `organizations.register`) | Register healthcare organization & owner    |
| `GET`    | `/organizations/me/api-clients`     | JWT (`owner`, `admin`, `staff`)         | List facility API clients                   |
| `POST`   | `/organizations/me/api-clients`     | JWT (`owner`, `admin`)                  | Provision OAuth2 API Client & Secret        |
| `DELETE` | `/organizations/me/api-clients/:id` | JWT (`owner`, `admin`)                  | Revoke facility API client credential       |
| `POST`   | `/auth/client-credentials`          | Public (Client Credentials)             | Exchange credentials for FHIR access token  |
| `GET`    | `/admin/organizations`              | `super_admin`, `verification_admin`     | Directory of facilities with status filters |
| `GET`    | `/admin/organizations/:id`          | `super_admin`, `verification_admin`     | Full facility details, members & clients    |
| `PATCH`  | `/admin/organizations/:id/status`   | `super_admin`, `verification_admin`     | Approve, reject, or suspend organization    |

---

## 3. Detailed Endpoint Specifications

### 3.1 Organization Registration

Creates a new healthcare facility in `pending` status, registers its primary administrative account, links the owner in `organization_members`, and dispatches an OTP verification code.

- **Endpoint**: `POST /v1/organizations/register`
- **Feature Flag Key**: `organizations.register` (returns HTTP 503 if disabled)
- **Rate Limit**: 10 requests / min / IP

#### Request Headers

```http
Content-Type: application/json
```

#### Request Body Schema

```json
{
  "name": "Shifa International Hospital Islamabad",
  "type_code": "hospital",
  "official_email": "info@shifa.pk",
  "phone": "+92518463000",
  "address": "Pitras Bukhari Road, Sector H-8/4, Islamabad",
  "registration_number": "IHRA-2023-8841",
  "admin_full_name": "Dr. Zeeshan Haider",
  "admin_email": "zeeshan.haider@shifa.pk",
  "admin_phone": "+923001234567",
  "admin_password": "HospitalAdminSecret!2026",
  "nationality_code": "PK"
}
```

#### Field Specifications & Validation Rules

| Field                 | Type   | Required | Rules & Constraints                                                                                            |
| --------------------- | ------ | -------- | -------------------------------------------------------------------------------------------------------------- |
| `name`                | String | Yes      | 2–255 characters, legal entity name                                                                            |
| `type_code`           | Enum   | Yes      | Exactly one of: `hospital`, `clinic`, `laboratory`, `other`                                                    |
| `official_email`      | String | Yes      | Valid RFC 5322 email, unique across `organizations`                                                            |
| `phone`               | String | Yes      | E.164 phone or Pakistani landline (`+9251...`)                                                                 |
| `address`             | String | No       | Max 500 characters, physical street location                                                                   |
| `registration_number` | String | No       | Max 100 characters, regulatory license (IHRA, PHC, etc.)                                                       |
| `admin_full_name`     | String | Yes      | 2–100 characters                                                                                               |
| `admin_email`         | String | Yes      | Valid email, unique across `users`                                                                             |
| `admin_phone`         | String | No       | E.164 phone format (`+923001234567`)                                                                           |
| `admin_password`      | String | Yes      | Production policy: 8–128 chars, $\ge 1$ uppercase, $\ge 1$ lowercase, $\ge 1$ digit, $\ge 1$ special character |
| `nationality_code`    | String | Yes      | ISO 3166-1 alpha-2 uppercase string (`PK`)                                                                     |

#### Successful Response (`201 Created`)

```json
{
  "organization": {
    "id": "32f6a77c-f791-42a9-a357-71ed30b22ce4",
    "name": "Shifa International Hospital Islamabad",
    "type_code": "hospital",
    "status": "pending",
    "official_email": "info@shifa.pk",
    "phone": "+92518463000"
  },
  "admin": {
    "id": "3ae1ceec-08f3-4d69-a367-1ea5d28cbcfd",
    "email": "zeeshan.haider@shifa.pk",
    "full_name": "Dr. Zeeshan Haider",
    "role": "owner"
  },
  "message": "Organization registered successfully. Please verify your OTP. Platform Admin approval is required before the organization can fully use the system."
}
```

#### Error Responses

- `400 Bad Request`: Validation failure on email, password strength, or missing required fields.
- `409 Conflict`: `An organization with this official email already exists` or `A user with this admin email or phone number already exists`.
- `503 Service Unavailable`: Feature flag `organizations.register` is disabled by admin.

---

### 3.2 Platform Admin Review & Facility Verification

Platform Administrators verify hospital credentials, physical facilities, and licenses before unlocking live system capabilities.

#### List Healthcare Organizations

- **Endpoint**: `GET /v1/admin/organizations`
- **Authorized Roles**: `super_admin`, `verification_admin`
- **Query Parameters**:
  - `page`: Integer (default: 1)
  - `limit`: Integer (default: 20, max: 100)
  - `status`: Optional filter (`pending`, `verified`, `suspended`, `rejected`)
  - `search`: Search across facility name, official email, registration number, or phone.

```http
GET /v1/admin/organizations?status=pending&limit=10 HTTP/1.1
Authorization: Bearer <SUPER_ADMIN_JWT>
```

#### Response (`200 OK`)

```json
{
  "items": [
    {
      "id": "32f6a77c-f791-42a9-a357-71ed30b22ce4",
      "name": "Shifa International Hospital Islamabad",
      "typeCode": "hospital",
      "status": "pending",
      "contactEmail": "info@shifa.pk",
      "contactPhone": "+92518463000",
      "registrationNumber": "IHRA-2023-8841",
      "city": null,
      "address": "Pitras Bukhari Road, Sector H-8/4, Islamabad",
      "country": "PK",
      "createdAt": "2026-10-28T12:42:36.778Z",
      "members": [
        {
          "id": "mem-uuid-1",
          "staffRole": "owner",
          "status": "active",
          "user": {
            "id": "3ae1ceec-08f3-4d69-a367-1ea5d28cbcfd",
            "email": "zeeshan.haider@shifa.pk",
            "role": "org_staff"
          }
        }
      ],
      "_count": {
        "members": 1,
        "apiClients": 0
      }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

#### Inspect Full Facility Details

- **Endpoint**: `GET /v1/admin/organizations/:id`
- **Authorized Roles**: `super_admin`, `verification_admin`
- Returns complete facility record, all associated staff members, and provisioned API clients.

#### Approve, Reject, or Suspend Facility

- **Endpoint**: `PATCH /v1/admin/organizations/:id/status`
- **Authorized Roles**: `super_admin`, `verification_admin`
- **Request Body**:
  ```json
  {
    "status": "verified",
    "reason": "IHRA healthcare provider license verified via official register."
  }
  ```
  _(Status accepts: `verified`, `rejected`, `suspended`, `pending`, or action aliases `approve`, `reject`, `suspend`)_
  > **Security & Validation Rules (ADR-BE-002)**:
  >
  > - `reason` is **required** and must be at least 5 characters long (max 500 characters).
  > - **Cascade Token Revocation & Kill-Switch**: Setting status to `suspended` or `rejected` automatically invalidates all active OAuth2 client credentials (`status = 'revoked'`, `revokedAt = NOW()`) in `api_clients` for that facility.
  > - Automatically logged to append-only `audit_log` under event code `ORGANIZATION_STATUS_UPDATED`.

#### Response (`200 OK`)

```json
{
  "id": "32f6a77c-f791-42a9-a357-71ed30b22ce4",
  "name": "Shifa International Hospital Islamabad",
  "status": "verified",
  "previousStatus": "pending",
  "updatedAt": "2026-10-28T12:42:44.706Z"
}
```

---

### 3.3 Organization Members & Profile Synchronization

When any user logs into HealthDastaan (`POST /v1/auth/login`) or fetches their live profile (`GET /v1/auth/me`), their memberships in hospitals and clinics are returned:

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "d9b2d63d-a233-4123-8478-f99a987d6e42",
  "user": {
    "id": "3ae1ceec-08f3-4d69-a367-1ea5d28cbcfd",
    "roles": ["org_staff", "org_owner"],
    "role": "org_staff",
    "nationality_code": "PK",
    "status": "active",
    "email": "zeeshan.haider@shifa.pk",
    "fullName": "Dr. Zeeshan Haider",
    "organizations": [
      {
        "id": "32f6a77c-f791-42a9-a357-71ed30b22ce4",
        "name": "Shifa International Hospital Islamabad",
        "typeCode": "hospital",
        "role": "owner",
        "status": "verified"
      }
    ]
  }
}
```

---

### 3.4 OAuth2 API Clients (EHR / FHIR Integration)

Healthcare organizations can generate machine-to-machine API credentials to integrate local Electronic Health Record (EHR) systems, Laboratory Information Systems (LIS), and automated appointment sync workers.

#### Create API Client

- **Endpoint**: `POST /v1/organizations/me/api-clients`
- **Authorized Facility Roles**: `owner`, `admin`
- **Prerequisite**: Facility must be in `verified` status.
- **Request Body**:
  ```json
  {
    "name": "Main Hospital FHIR Connector",
    "scopes": ["fhir:read", "fhir:write", "appointments:read"],
    "organizationId": "32f6a77c-f791-42a9-a357-71ed30b22ce4"
  }
  ```
  _(Note: `organizationId` is optional if the user belongs to only one organization)_

#### Response (`201 Created`)

```json
{
  "id": "30db4abf-3158-4ee0-8806-aa16709f1937",
  "organizationId": "32f6a77c-f791-42a9-a357-71ed30b22ce4",
  "name": "Main Hospital FHIR Connector",
  "clientId": "hd_live_9a7b8c1d2e3f4a5b6c7d8e9f",
  "clientSecret": "hd_sec_4f9a12bc890e71d3e5a7b9c1d2e3f4a5b6c7d8e9f0123456",
  "scopes": ["fhir:read", "fhir:write", "appointments:read"],
  "status": "active",
  "createdAt": "2026-10-28T12:42:46.360Z",
  "warning": "Store this clientSecret securely. It will never be shown again."
}
```

#### List API Clients

- **Endpoint**: `GET /v1/organizations/me/api-clients?organizationId=32f6a77c-f791-42a9-a357-71ed30b22ce4`
- **Authorized Facility Roles**: `owner`, `admin`, `staff`
- Returns all provisioned integration credentials with secrets masked.

#### Revoke API Client

- **Endpoint**: `DELETE /v1/organizations/me/api-clients/:id`
- **Authorized Facility Roles**: `owner`, `admin`
- Transitions status to `revoked` and records `revokedAt`. All future authentication attempts with this client ID are rejected immediately.

---

### 3.5 OAuth2 Client Credentials Grant

External hospital servers exchange provisioned `clientId` and `clientSecret` for a short-lived machine-to-machine JWT access token.

- **Endpoint**: `POST /v1/auth/client-credentials`
- **Auth Type**: Public (Client Credentials)
- **Rate Limit**: 60 requests / min / IP

#### Request Body

```json
{
  "clientId": "hd_live_9a7b8c1d2e3f4a5b6c7d8e9f",
  "clientSecret": "hd_sec_4f9a12bc890e71d3e5a7b9c1d2e3f4a5b6c7d8e9f0123456"
}
```

#### Response (`200 OK`)

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "fhir:read fhir:write appointments:read"
}
```

#### Token Payload Decoded

```json
{
  "sub": "30db4abf-3158-4ee0-8806-aa16709f1937",
  "organizationId": "32f6a77c-f791-42a9-a357-71ed30b22ce4",
  "role": "api_client",
  "roles": ["api_client"],
  "scopes": ["fhir:read", "fhir:write", "appointments:read"],
  "type": "client_credentials",
  "iat": 1793191368,
  "exp": 1793194968
}
```

#### Error Handling

- `401 Unauthorized`: Invalid client secret or unrecognized client ID (`Invalid client credentials`).
- `403 Forbidden`: Client credential belongs to an organization whose status is not `verified` (`Organization is not active or verified`).

---

### 3.6 Independent Doctor Automatic Practice Scaffolding

To maintain universal compliance with the architectural law:

> **"Every clinical record belongs to an organization."**

When a doctor registers independently via `POST /v1/auth/register/practitioner`:

1. The backend automatically creates an individual practice organization:
   - `name`: `Dr. <GivenName> <FamilyName> Practice`
   - `typeCode`: `clinic`
   - `isIndividual`: `true`
   - `status`: `verified`
2. Creates an `organization_members` entry binding the doctor as `staffRole: 'owner'`, `status: 'active'`.
3. Creates a `practitioner_roles` entry binding the doctor's clinical specialty code (`specialtyCode`) to their personal practice.

---

## 4. Audit Log Events Matrix

Every lifecycle event in the organization module is written to the immutable `audit_log` table:

| Action Code                   | Resource Type   | Actor                     | Metadata Captured                                |
| ----------------------------- | --------------- | ------------------------- | ------------------------------------------------ |
| `ORGANIZATION_REGISTERED`     | `organizations` | Admin User UUID           | Org name, type code, official email, admin email |
| `ORGANIZATION_STATUS_UPDATED` | `organizations` | Platform Admin UUID       | Previous status, new status, admin reason        |
| `API_CLIENT_CREATED`          | `api_clients`   | Facility Owner/Admin UUID | Org UUID, client ID, client name, granted scopes |
| `API_CLIENT_REVOKED`          | `api_clients`   | Facility Owner/Admin UUID | Org UUID, revoked client ID                      |
| `CLIENT_CREDENTIALS_AUTH`     | `api_clients`   | API Client UUID           | Org UUID, client ID, scopes requested            |

---

## 5. cURL Testing Guide

### 1. Register New Hospital

```bash
curl -X POST http://localhost:3000/v1/organizations/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Quaid-e-Azam International Hospital",
    "type_code": "hospital",
    "official_email": "contact@qih.com.pk",
    "phone": "+92518449100",
    "address": "Near Golra Mor, Peshawar Road, Islamabad",
    "registration_number": "IHRA-2022-4100",
    "admin_full_name": "Dr. Tariq Niazi",
    "admin_email": "tariq.niazi@qih.com.pk",
    "admin_phone": "+923005551234",
    "admin_password": "HospitalAdminSecret!2026",
    "nationality_code": "PK"
  }'
```

### 2. Super Admin Approves Hospital

```bash
curl -X PATCH http://localhost:3000/v1/admin/organizations/<ORGANIZATION_UUID>/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <SUPER_ADMIN_JWT>" \
  -d '{
    "status": "verified",
    "reason": "Facility inspected and regulatory license verified"
  }'
```

### 3. Facility Admin Provisions API Client

```bash
curl -X POST http://localhost:3000/v1/organizations/me/api-clients \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <FACILITY_ADMIN_JWT>" \
  -d '{
    "name": "Hospital EHR FHIR Connector",
    "scopes": ["fhir:read", "fhir:write"]
  }'
```

### 4. Exchange Client Credentials for Token

```bash
curl -X POST http://localhost:3000/v1/auth/client-credentials \
  -H "Content-Type: application/json" \
  -d '{
    "clientId": "<GENERATED_CLIENT_ID>",
    "clientSecret": "<GENERATED_CLIENT_SECRET>"
  }'
```

# HealthDastaan — Web & Mobile Authentication Integration Guide

A complete, practical guide explaining **how the HealthDastaan Authentication APIs connect with and work inside both the Web App (Next.js) and the Mobile App (Flutter)**.

---

## 1. High-Level Architecture: How It Works

Both the **Next.js Web frontend** and the **Flutter Mobile app** talk to the **exact same backend endpoints**. The backend does not care which device is calling it—it uses standard **JSON over HTTPS** with **JWT Bearer Tokens**.

```
  ┌─────────────────────────┐          ┌─────────────────────────┐
  │   Next.js (Web App)     │          │   Flutter (Mobile App)  │
  └────────────┬────────────┘          └────────────┬────────────┘
               │                                    │
               │ HTTP Requests (JSON)               │ HTTP Requests (JSON)
               │ Authorization: Bearer <token>      │ Authorization: Bearer <token>
               ▼                                    ▼
       ┌────────────────────────────────────────────────────┐
       │       HealthDastaan NestJS Backend (/v1/auth)      │
       └────────────────────────┬───────────────────────────┘
                                │
                                ▼
       ┌────────────────────────────────────────────────────┐
       │             Neon PostgreSQL Database               │
       │   (users, patients, practitioners, refresh_tokens) │
       └────────────────────────────────────────────────────┘
```

---

## 2. Token Strategy: Access Token vs. Refresh Token

When a user logs in, the backend sends back **two tokens**:

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "e0c710ec-02e3-47c4-b906-e02ae3ab2115",
  "user": {
    "id": "...",
    "roles": ["patient"],
    "nationality_code": "PK",
    "fullName": "Fatima Khan",
    "email": "fatima.khan@example.com",
    "phone": "+923001234567",
    "status": "active",
    "organizations": [
      {
        "id": "32f6a77c-f791-42a9-a357-71ed30b22ce4",
        "name": "Shifa International Hospital",
        "typeCode": "hospital",
        "role": "owner",
        "status": "verified"
      }
    ]
  }
}
```

### Why two tokens?

| Token             | Lifespan       | What It Is Used For                                                                                                                                  | Where It Is Stored                                                                                                 |
| ----------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Access Token**  | **15 minutes** | Attached to **every** HTTP request header (`Authorization: Bearer <token>`) to access protected data (e.g. view medical records, book appointments). | Kept in **memory** (Web) or **Secure Storage** (Mobile). Short lifespan means if it is stolen, it expires quickly. |
| **Refresh Token** | **7 days**     | Used **only** to get a new access token when the 15-minute one expires. Never sent on regular API calls.                                             | Stored in **Flutter Secure Storage** (Mobile) or **HTTP-only Cookie / Storage** (Web).                             |

---

## 3. The 5 Core Authentication Flows

---

### Flow 1: Signup & Account Activation (OTP)

```
User (Web/App)              Frontend Client                   Backend API
     │                             │                               │
     │── 1. Fills signup form ────▶│                               │
     │                             │── 2. POST /auth/register ────▶│
     │                             │                               │── 3. Hashes password (bcrypt)
     │                             │                               │── 4. Generates 6-digit OTP
     │                             │                               │── 5. Saves user as 'pending'
     │                             │◀─ 6. Returns { userId } ──────│
     │                             │                               │
     │◀─ 7. Shows OTP screen ──────│                               │
     │                             │                               │
     │── 8. Enters 6-digit code ──▶│                               │
     │                             │── 9. POST /auth/verify-otp ──▶│
     │                             │      { userId, code }         │── 10. Validates OTP hash
     │                             │                               │── 11. Upgrades status to 'active'
     │                             │◀─ 12. "Verified successfully"─│
     │                             │                               │
     │◀─ 13. Navigates to Login ───│                               │
```

1. The patient or doctor fills in the registration form in the app or website.
2. The frontend sends `POST /v1/auth/register/patient` (or `/register/practitioner`).
3. The backend creates the account with status `pending_verification`, generates a 6-digit OTP, and returns the `userId`.
4. The frontend transitions to the **"Enter Verification Code"** screen.
5. User enters the code, frontend sends `POST /v1/auth/verify-otp`.
6. Backend verifies the code, marks the user `active`, and frontend redirects to login.

---

### Flow 2: Login Flow (Email or Phone)

```
User (Web/App)              Frontend Client                   Backend API
     │                             │                               │
     │── 1. Enters email/phone ───▶│                               │
     │      and password           │── 2. POST /auth/login ───────▶│
     │                             │      { identifier, password,  │── 3. Detects email vs phone
     │                             │        platform, deviceToken }│── 4. Verifies password
     │                             │                               │── 5. Checks lockout / status
     │                             │                               │── 6. Creates JWT token pair
     │                             │◀─ 7. { accessToken, ──────────│
     │                             │        refreshToken, user }   │
     │                             │                               │
     │                             │── 8. Saves tokens in storage  │
     │◀─ 9. Opens Home Dashboard ──│                               │
```

1. User enters either **Email** or **Phone number** (`+923001234567`) and password.
2. Frontend optionally includes `platform: "android"` and FCM `deviceToken` (for push notifications).
3. Backend validates credentials, checks if the account is locked (5 failed attempts locks for 15 mins).
4. Backend returns `{ accessToken, refreshToken, user }`.
5. Frontend stores tokens securely and updates the app state to **Logged In**.

---

### Flow 3: Calling Protected APIs

Every time the user navigates the app (e.g., viewing medical records, appointments, mental health logs), the frontend attaches the access token:

```http
GET /v1/phr/records
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

The backend's `JwtAuthGuard` intercepts the request:

- Checks the cryptographic signature of the token.
- Extracts the user's ID, role, and profile ID.
- If valid: lets the request proceed to the controller.
- If invalid or expired: immediately returns `401 Unauthorized`.

---

### Flow 4: Silent Token Refresh (The "Never Logged Out" Magic)

When the 15-minute access token expires, **we do not log the user out!**

Instead, the frontend HTTP client has an **Interceptor** that automatically detects the `401 Unauthorized`, asks the backend for a new access token, and retries the original request without the user even noticing!

```
Frontend Client                        Backend API
     │                                      │
     │── 1. GET /v1/phr/records ───────────▶│
     │      (with expired accessToken)      │── 2. Token expired!
     │◀─ 3. 401 Unauthorized ───────────────│
     │                                      │
     │── 4. POST /v1/auth/refresh ─────────▶│
     │      { refreshToken }                │── 5. Checks refresh token in DB
     │                                      │── 6. Rotates to new token pair
     │◀─ 7. { new accessToken, ─────────────│
     │        new refreshToken }            │
     │                                      │
     │── 8. Re-sends GET /v1/phr/records ──▶│
     │      (with NEW accessToken)          │── 9. Token valid!
     │◀─ 10. 200 OK (Medical Records Data) ─│
```

> [!IMPORTANT]
> **Token Rotation & Anti-Theft**: Every time `/v1/auth/refresh` is called, the old refresh token is destroyed and replaced with a new one. If a hacker tries to steal and reuse an old refresh token, the backend detects the replay attack and revokes all sessions in that family immediately.

---

### Flow 5: Logout Flow

1. User clicks **"Logout"** in settings.
2. Frontend sends `POST /v1/auth/logout` with `refreshToken`.
3. Backend marks the refresh token as revoked (`revoked_at = NOW()`).
4. Frontend wipes the tokens from local storage and redirects to the Login screen.

---

## 4. Complete Code: Flutter (Mobile App) Integration

Here is the production-ready implementation for Flutter using the popular `dio` package and `flutter_secure_storage`.

### Step 1: Install Dependencies in Flutter (`pubspec.yaml`)

```yaml
dependencies:
  dio: ^5.7.0
  flutter_secure_storage: ^9.2.2
```

### Step 2: Storage Helper (`secure_storage_service.dart`)

```dart
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class SecureStorageService {
  static const _storage = FlutterSecureStorage();

  static const _keyAccessToken = 'access_token';
  static const _keyRefreshToken = 'refresh_token';

  static Future<void> saveTokens({required String access, required String refresh}) async {
    await _storage.write(key: _keyAccessToken, value: access);
    await _storage.write(key: _keyRefreshToken, value: refresh);
  }

  static Future<String?> getAccessToken() async => await _storage.read(key: _keyAccessToken);
  static Future<String?> getRefreshToken() async => await _storage.read(key: _keyRefreshToken);

  static Future<void> clearAll() async => await _storage.deleteAll();
}
```

### Step 3: Dio HTTP Client with Auto-Refresh Interceptor (`api_client.dart`)

```dart
import 'package:dio/dio.dart';
import 'secure_storage_service.dart';

class ApiClient {
  // Use 10.0.2.2 for Android Emulator, or your machine's IP for physical devices
  static const String baseUrl = 'http://10.0.2.2:3000/v1';

  late final Dio dio;

  ApiClient() {
    dio = Dio(BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 10),
      headers: {'Content-Type': 'application/json'},
    ));

    // Interceptor: attaches Bearer token & handles 401 token refresh automatically
    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = await SecureStorageService.getAccessToken();
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          return handler.next(options);
        },
        onError: (DioException error, handler) async {
          // If 401 Unauthorized received and not on login/refresh endpoints
          if (error.response?.statusCode == 401 &&
              !error.requestOptions.path.contains('/auth/login') &&
              !error.requestOptions.path.contains('/auth/refresh')) {

            final refreshed = await _refreshToken();
            if (refreshed) {
              // Retry original request with new access token
              final newToken = await SecureStorageService.getAccessToken();
              error.requestOptions.headers['Authorization'] = 'Bearer $newToken';

              final cloneReq = await dio.request(
                error.requestOptions.path,
                options: Options(
                  method: error.requestOptions.method,
                  headers: error.requestOptions.headers,
                ),
                data: error.requestOptions.data,
                queryParameters: error.requestOptions.queryParameters,
              );
              return handler.resolve(cloneReq);
            }
          }
          return handler.next(error);
        },
      ),
    );
  }

  Future<bool> _refreshToken() async {
    try {
      final refreshToken = await SecureStorageService.getRefreshToken();
      if (refreshToken == null) return false;

      // Create raw dio to avoid infinite interceptor loops
      final refreshDio = Dio(BaseOptions(baseUrl: baseUrl));
      final response = await refreshDio.post('/auth/refresh', data: {
        'refreshToken': refreshToken,
      });

      if (response.statusCode == 200) {
        await SecureStorageService.saveTokens(
          access: response.data['accessToken'],
          refresh: response.data['refreshToken'],
        );
        return true;
      }
    } catch (_) {
      // Refresh token expired or reused -> clear storage to force re-login
      await SecureStorageService.clearAll();
    }
    return false;
  }
}
```

### Step 4: Authentication Repository (`auth_repository.dart`)

```dart
import 'package:dio/dio.dart';
import 'api_client.dart';
import 'secure_storage_service.dart';

class AuthRepository {
  final ApiClient _client = ApiClient();

  // 1. Patient Signup
  Future<String> registerPatient({
    String? email,
    String? phone,
    required String password,
    required String givenName,
    required String familyName,
    String? cnic,
  }) async {
    final res = await _client.dio.post('/auth/register/patient', data: {
      'email': email,
      'phone': phone,
      'password': password,
      'givenName': givenName,
      'familyName': familyName,
      'cnic': cnic,
    });
    return res.data['userId'];
  }

  // 2. Verify OTP
  Future<void> verifyOtp({required String userId, required String code}) async {
    await _client.dio.post('/auth/verify-otp', data: {
      'userId': userId,
      'code': code,
      'purpose': 'verify_account',
    });
  }

  // 3. Login
  Future<Map<String, dynamic>> login({
    required String identifier,
    required String password,
    String? fcmToken,
  }) async {
    final res = await _client.dio.post('/auth/login', data: {
      'identifier': identifier,
      'password': password,
      'platform': 'android',
      'deviceToken': fcmToken,
    });

    await SecureStorageService.saveTokens(
      access: res.data['accessToken'],
      refresh: res.data['refreshToken'],
    );

    return res.data['user'];
  }

  // 4. Get Current Profile
  Future<Map<String, dynamic>> getProfile() async {
    final res = await _client.dio.get('/auth/me');
    return res.data;
  }

  // 5. Logout
  Future<void> logout() async {
    final refreshToken = await SecureStorageService.getRefreshToken();
    if (refreshToken != null) {
      try {
        await _client.dio.post('/auth/logout', data: {'refreshToken': refreshToken});
      } catch (_) {}
    }
    await SecureStorageService.clearAll();
  }
}
```

---

## 5. Complete Code: Next.js (Web App) Integration

Here is the production-ready implementation for Next.js / React using `axios`.

### Step 1: Install Axios

```bash
npm install axios
```

### Step 2: Axios Client with Auto-Refresh Interceptor (`lib/apiClient.ts`)

```typescript
import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/v1";

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// 1. Request Interceptor: Attach Access Token
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 2. Response Interceptor: Catch 401 & Auto-Rotate Refresh Token
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/login") &&
      !originalRequest.url?.includes("/auth/refresh")
    ) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem("refresh_token");
        if (!refreshToken) throw new Error("No refresh token");

        // Request new tokens using isolated axios instance
        const response = await axios.post(`${BASE_URL}/auth/refresh`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data;

        localStorage.setItem("access_token", accessToken);
        localStorage.setItem("refresh_token", newRefreshToken);

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh token failed -> clear session and redirect to login
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
```

### Step 3: Auth Service (`services/authService.ts`)

```typescript
import { apiClient } from "@/lib/apiClient";

export interface UserProfile {
  id: string;
  role: string;
  status: string;
  email?: string;
  phone?: string;
  givenName?: string;
  familyName?: string;
  profileId?: string;
}

export const authService = {
  // 1. Patient Registration
  async registerPatient(data: {
    email?: string;
    phone?: string;
    password: string;
    givenName: string;
    familyName: string;
    cnic?: string;
    dob?: string;
    gender?: string;
  }) {
    const res = await apiClient.post("/auth/register/patient", data);
    return res.data; // { userId, message }
  },

  // 2. Verify OTP
  async verifyOtp(
    userId: string,
    code: string,
    purpose: "verify_account" | "reset_password"
  ) {
    const res = await apiClient.post("/auth/verify-otp", { userId, code, purpose });
    return res.data;
  },

  // 3. Login
  async login(identifier: string, password: string) {
    const res = await apiClient.post("/auth/login", {
      identifier,
      password,
      platform: "web",
    });

    const { accessToken, refreshToken, user } = res.data;
    localStorage.setItem("access_token", accessToken);
    localStorage.setItem("refresh_token", refreshToken);

    return user as UserProfile;
  },

  // 4. Get Current Profile
  async getProfile(): Promise<UserProfile> {
    const res = await apiClient.get("/auth/me");
    return res.data;
  },

  // 5. Logout
  async logout() {
    const refreshToken = localStorage.getItem("refresh_token");
    if (refreshToken) {
      try {
        await apiClient.post("/auth/logout", { refreshToken });
      } catch (_) {}
    }
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    window.location.href = "/login";
  },
};
```

---

## 6. Summary Comparison: Web vs. Mobile

| Feature                         | Next.js (Web)                         | Flutter (Mobile)                             |
| ------------------------------- | ------------------------------------- | -------------------------------------------- |
| **Base URL**                    | `http://localhost:3000/v1`            | `http://10.0.2.2:3000/v1` (Android Emulator) |
| **HTTP Client**                 | `axios` or `fetch`                    | `dio` or `http`                              |
| **Token Storage**               | `localStorage` or Secure Cookies      | `flutter_secure_storage`                     |
| **Header Format**               | `Authorization: Bearer <accessToken>` | `Authorization: Bearer <accessToken>`        |
| **Auto-Refresh**                | Axios Response Interceptor            | Dio Response Interceptor                     |
| **Push Notifications**          | Web Push API (optional)               | FCM Device Token (`deviceToken`)             |
| **Account Lockout**             | Same: 5 bad attempts = 15-min lock    | Same: 5 bad attempts = 15-min lock           |
| **Account Blocked / Suspended** | HTTP 403 with `blockedReason`         | HTTP 403 with `blockedReason`                |
| **Feature Maintenance**         | HTTP 503 with maintenance message     | HTTP 503 with maintenance message            |

---

## 7. Handling Account Status & Feature Flags on Frontends

### 7.1 Handling Account Suspension / Block (HTTP 403)

When an account is blocked or suspended by an administrator, the backend returns:

```json
{
  "statusCode": 403,
  "errorCode": "FORBIDDEN",
  "message": "Account has been blocked: Violation of Terms of Service",
  "requestId": "uuid"
}
```

**Frontend Action**: Show an informative modal displaying `message` and provide a "Contact Support" button. Clear local storage tokens.

### 7.2 Handling Feature Flags / Maintenance Mode (HTTP 503)

When an administrative feature flag is disabled (e.g. `auth.forgot_password` or `phr.document_upload`), the backend returns:

```json
{
  "statusCode": 503,
  "errorCode": "SERVICE_UNAVAILABLE",
  "message": "Feature 'auth.forgot_password' is temporarily disabled: Emergency maintenance on mail gateway",
  "requestId": "uuid"
}
```

**Frontend Action**: Intercept `statusCode === 503` in your Axios / Dio error interceptor to display a friendly maintenance banner with the exact server-provided reason.

---

## 8. Frontend Form Validation Specification & Schemas

For complete copy-paste ready **Zod validation schemas (Next.js)** and **Dart validators (Flutter)** matching all backend rules (strong passwords, E.164 phone formats, CNIC/Passport, DOB limits), refer to:
👉 **[Web & Mobile Frontend Validation Specification](https://github.com/aabdulrafay/healthdastaanbackend/blob/development/docs/05-quality/VALIDATION_SPEC.md)**
