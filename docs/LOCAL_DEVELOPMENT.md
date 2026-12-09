> Status: Current | Last updated: 2026-12-09

# Web local verification

## S2-4 verification

ESLint and TypeScript passed. Vitest passed all 79 tests. The S2-4 production build passed. Playwright passed all 16 tests against a locally started production build with mocked onboarding responses and an isolated loopback API setting. No live OTP delivery, credential upload and review, or authenticated dashboard data was verified.

## Playwright fixture port

The local E2E API fixture binds to `127.0.0.1:3201`, outside the Windows excluded port range that includes 3101. Playwright configures the web app to use the same fixture URL.

## 2026-12-09 verification

`npm run lint`, `npm run typecheck`, `npm test` (14 files, 85 tests), `npm run test:e2e` (35 tests), `npm run build`, and `npm run format:check` passed in the Windows development worktree. E2E uses the synthetic loopback API fixture; no live service was contacted.
