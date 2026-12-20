# Bonus Track 4 — Automated testing evidence

## Local results

Validated on December 20, 2026, using Node.js 24.15.0 and Vitest 5.1.2:

| Command | Result |
| --- | --- |
| `cd frontend; npm test` | 11 test files passed; 59 tests passed |
| `node --test tests/api.test.cjs` from repository root | 9 tests passed |
| `cd frontend; npm run build` | Production build succeeded |
| `npm audit --audit-level=high` in frontend and backend | 0 vulnerabilities in each |

The four root-level frontend component/hook test files are in
`tests/frontend/`. The existing seven frontend test files remain in
`frontend/react-app/src/tests/`. Vitest runs both sets.

## Remote CI status

`.github/workflows/ci.yml` runs frontend tests, audit and build, and backend
integration tests and audit. The most recent recorded GitHub Actions run is
`50641342350` on commit `afce27c`; both jobs concluded with failure. The
available job-log service returned HTTP 404, so the failure cause is not
known. Local success does not establish that remote CI passed. Re-run the
workflow and attach the successful run's evidence before claiming remote CI
success.

## Deployment status

The Render and Vercel configurations have not been provisioned or verified.
There are no verified live URLs to report. Use
[`../deployment/README.md`](../deployment/README.md) to complete deployment
and record the actual URLs.
