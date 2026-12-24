# Web UX results

Last updated 2026-12-24

## Before Slice 1

### Fixed

- Made the administrator phone required in the organization registration request type to match the existing form and API.
- Doctor registration now requires email and phone in the request type, matching the backend and dual OTP flow. The form already validates both. Runtime validation, messages and requests are unchanged.

## Slice 1

Urdu body text uses a relative line height of 2.25 and headings use 1.9. Focus outlines use the shared 2px width and offset.

The shared palette has minimum text contrast of 6.43:1 in light mode and 6.25:1 in dark mode across primary, secondary, accent, status and body text pairs. Borders and focus rings against the three base surfaces reach at least 4.05:1 and 5.02:1 respectively.

## Slice 2

Localized doctor quick actions, availability notices, session fallback text, portal switching, pagination and selection controls. Interactive controls have a minimum target of 44 CSS pixels.

## Slice 4 scheduling plan

The two-mode slot form lets doctors choose one slot or split the same day’s time window into intervals, using the existing slot generation and booking rules.

## Web audit results

| ID    | Before                                                  | After                                                                                                               |
| ----- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| UX-01 | Registration on one long page                           | Doctor account, professional details and review in three steps. Organization details and administrator in two steps |
| UX-02 | English quick actions, availability and shared controls | English and Urdu messages with mirrored pagination arrows                                                           |
| UX-03 | Consent audits                                          | Shared Patients at the same /org/audits address                                                                     |
| UX-09 | FHIR resources in the main clinical view                | Closed technical section with the existing per-resource JSON controls                                               |
| UX-13 | Small controls                                          | Minimum 44px targets and labeled removal actions                                                                    |
| UX-14 | Fixed 36px Urdu line height                             | Relative spacing for text and headings                                                                              |
| UX-16 | Different portal navigation styles                      | Shared colors and focus treatment. Full sidebar redesign deferred to FYP-II                                         |

Doctor signup now takes two Next actions before submission. Organization registration takes one. Back keeps field values. The doctor account step requires both OTP destinations. Shared Patients still takes one sidebar click. Inspecting JSON takes two clicks instead of one. Single slots remain the default. Repeating slots still requires one mode selection.

## Verification

99 unit and 99 browser tests passed, including registration, navigation and accessibility checks. Lint, type checks and the production build passed. [After screenshots](screenshots/after/) use isolated fixtures. A safe live account environment was unavailable.
