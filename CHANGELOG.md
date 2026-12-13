> Status: Current | Last updated: 2026-12-13

# Web changelog

## 2026-12-13

- Added Git hooks in `.githooks/`, hook setup scripts and the Commit Policy workflow, which reject automatic tool attribution, tool co-author trailers and unknown identities in new commits.
- Turned off automatic commit attribution in the shared editor and assistant settings, and pointed the assistant instruction files to `AGENTS.md`.
- Added the missing English and Urdu messages from the published API error catalogue and updated the standalone contract test catalogue.
- Fixed TypeScript configuration formatting.

## 2026-12-08

- Added refinement-phase rules to `AGENTS.md` and a `CLAUDE.md` pointer; updated the documentation index.
- Aligned sign-in and registration labels with the Doctor and Clinic/Hospital terminology in English and Urdu.
- Localized the current medications heading, distinguished Urdu Cancel from Revoke, and isolated example identifiers in Urdu authentication copy.

## 2026-12-05

- `bc715dc` Added secure BFF login and proxy, corrected professional shared-patient flows, and added Urdu RTL.
- `a7f57d1` Merged main into development.
- Reorganized the client documentation and archived historical guides.

## 2026-12-03

- `fff3ba8` Updated AGENTS and added GEMINI instructions.
- `29acb9b` Merged the Rafay branch.

- Added documentation update rules, a pull request checklist, and offline Markdown link CI. Reconciled the historical documentation with current guidance.

- Verified the documentation branch deployment checks and aligned CI with the documented test isolation and build configuration.

## 2026-12-06

- Added contract-driven organization verification and scoped practitioner onboarding with evidence actions.
- Added semantic web tokens and bilingual API error mapping.
- Replaced simulated dashboard and contact results with real figures or planned states.

## 2026-12-07

- Implemented M7-3 doctor scheduling on `/doctor/schedule` (PKT weekly view, single/bulk slot creation, free-slot deletion, appointment details modal, complete after start, cancel with required reason), added `feeNightAmount` to `/doctor/settings`, allowlisted the 6 M7 doctor appointment proxy routes in `src/lib/bff-allowlist.ts`, localized English/Urdu strings and M7 error codes (`SLOT_OVERLAP`, `SLOT_ALREADY_BOOKED`, `APPOINTMENT_NOT_CANCELLABLE`, `APPOINTMENT_NOT_COMPLETABLE`), and added Vitest + Playwright coverage.
- Fixed CI Prettier formatting drift across 12 source/test/doc files and replaced the dead `ClinicalTelemetryPreview.tsx` link in `docs/archive/HEALTHDASTAAN_PROJECT_EXPLANATION_WEB.md` so Documentation and Code Formatting CI pass.
- Applied the shared light and dark palette to public, authentication and portal routes. Bundled Plus Jakarta Sans and Noto Nastaliq Urdu and aligned the portal navigation with the shared sidebar pattern.
- Localized common navigation and form copy, added shared retry and feedback states, and standardized consent expiry and service check formats.
- Removed invented service uptime values. Added a required confirmation reason for credential deletion and API-client revocation.
- Added bilingual light and dark Playwright screenshots and axe checks using synthetic data and the existing role guards.

- Finished U3 form hint and error associations, numeric identifier masking, portal display labels, keyboard dialog handling and additional bilingual 360 px route verification.

## 2026-12-09

- Moved the Playwright API fixture to a Windows-available port and shared the port value between the fixture server and web app configuration.
- Recorded the Authorship guidance and standardized pull request template.
