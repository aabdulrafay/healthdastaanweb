> Status: Current | Last updated: 2026-12-14

# Web design implementation

Sign-in and registration use the Doctor and Clinic/Hospital terms from the shared UX glossary in both locales.
Urdu authentication examples isolate email addresses and phone numbers. Urdu confirmation dialogs use distinct labels for safe dismissal and revocation.

The web palette, spacing, radii, type scale and shadows start in [the shared tokens](../src/styles/tokens.css). [Global CSS](../src/app/globals.css) exposes those values through Tailwind 4 and applies the shared focus indicator and reduced-motion preference. Plus Jakarta Sans and Noto Nastaliq Urdu are bundled locally with their licenses. Web theme follows the operating system until a user selects light or dark, then remembers the selection.

[The portal shell](../src/components/layout/PortalLayout.tsx) uses a desktop sidebar and a mobile dialog with localized navigation, an active-page indicator and a skip link. The root layout uses the selected locale to set language and direction. Directional arrows mirror in Urdu. Navigation, page copy and accessible names use the English and Urdu catalogues. Clinician-authored names, results, and technical codes retain their original values.

| Routes                                                                        | U3 treatment                                                                                                                                                                                                                                                          |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home, about, services, contact, mobile app and 404                            | Shared palette and action styles, localized public navigation and principal copy. Contact remains a planned state.                                                                                                                                                    |
| Status                                                                        | Shows the result, response time and Pakistan time of the existing API health check. Loading and failed requests have distinct states.                                                                                                                                 |
| Login, practitioner signup, organization registration, OTP, forgot and reset  | Tokenized forms, translated principal labels and validation feedback, shared password, OTP and select controls where adopted.                                                                                                                                         |
| Unauthorized, wrong portal, organization pending and practitioner application | Localized guidance and approval states, shared actions and credential confirmation.                                                                                                                                                                                   |
| Practitioner dashboard, patients, records, schedule and settings              | Live counts or explicit states, localized patient search and actions, consent access chips, weekly PKT slots, clinic payment status, category capability gating, amend/history/correction inbox modals, masked CNIC reveal, locked-field requests and Pakistan dates. |
| Organization dashboard, staff, audits, API clients and settings               | Live counts, retryable membership and settings states, shared consent statuses, clinical write feedback, contact verification/change OTP, locked-field requests and checked API-client revocation.                                                                    |
| Practitioner mental health and organization reports                           | Shared localized planned state.                                                                                                                                                                                                                                       |

## U3 completion

Registration, recovery and OTP controls use associated hints, required states and inline error announcements. Recovery displays phone and CNIC identifiers with masking. Profile presentation uses Pakistan phone formatting and localized saved rupee fees. Portal descriptors translate recognized roles, facility types, consent categories, clinical statuses and API scopes. Unrecognized technical data is handled without inventing a status.

The FHIR preview is keyboard focusable and the API-client provision and confirmation dialogs use native modal focus management. The mobile controls use the shared 44 px target.

## Pending live verification

- **S2-6** covers deployed authentication and OTP delivery, with authorized test accounts. Live profile reads, clinical writeback and API-client actions require an approved isolated test environment.
- **U4** covers manual assistive-technology checks, keyboard traversal, both languages and themes, real-device touch targets, and text resizing and reflow.

## Browser verification

The [U3 suite](../e2e/u3-visual.spec.ts) captures login, practitioner patients and organization audits in both locales and themes. It checks 360 px document width, portal navigation by keyboard, and serious or critical axe violations on login and practitioner patients. Screenshots are recorded in the ignored Playwright test-results directory. Portal authentication uses a signed synthetic session and an isolated local upstream so the production role guards remain in use. The browser intercepts shared-patient and summary requests with synthetic data.

The initial U3 run passed ESLint, TypeScript, 79 Vitest tests, the Next.js production build and 28 Playwright scenarios. The 12 visual cases produced mobile and desktop screenshots. The eight axe scans on login and practitioner patients found no serious or critical violations. The remaining pages and live backend flows were outside those scans.

The follow-up suite adds bilingual route reflow at 360 px and keyboard navigation through the API-client provisioning dialog, including Escape and focus return. The formatting tests cover Pakistan dates, numeric identifier masking, and preserving an existing mask.

U3 follow-up verification passed lint, typecheck, 81 unit tests, 32 Playwright scenarios and the production build against the isolated loopback fixture. Eight axe scans returned no serious or critical violations.
