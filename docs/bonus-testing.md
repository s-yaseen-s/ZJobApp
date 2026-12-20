# Bonus Track 4 — Automated testing evidence

## Local results

Validated on December 20, 2026, using Node.js 24.15.0 and Vitest 5.1.2:

| Command | Result |
| --- | --- |
| `cd frontend; npm test` | 12 test files passed; 62 tests passed |
| `node --test tests/api.test.cjs` from repository root | 9 tests passed |
| `cd frontend; npm run build` | Production build succeeded |
| `npm audit --audit-level=high` in frontend and backend | 0 vulnerabilities in each |

The five root-level frontend component, hook, and Cloudflare API test files are
in `tests/frontend/`. The existing seven frontend test files remain in
`frontend/react-app/src/tests/`. Vitest runs both sets.

## Remote CI status

`.github/workflows/ci.yml` runs frontend tests, audit and build, and backend
integration tests and audit. The latest run, [`50646888629`](https://github.com/s-yaseen-s/ZJobApp/actions/runs/50646888629),
did not start either job; GitHub reported that the account is locked due to a
billing issue. This is not a test failure. The repository is public and uses
standard GitHub-hosted runners, which GitHub documents as free for public
repositories. GitHub Support must resolve the account restriction before the
workflow can be rerun. Local success does not establish that remote CI passed.

## Deployment status

Render was not deployed because its setup flow requested payment details. The
production Vercel frontend is available at `https://zjobapp.vercel.app`, but its
`/api/jobs` path returns the SPA HTML instead of JSON. Cloudflare Pages is live
at `https://zjobapp.pages.dev`; the homepage, a direct React route, and GET
requests for 7 jobs and 3 applications are verified. The job board search,
job details, tracker, and main application routes were checked in the browser.
Live application creation, inline status update, editing, and deletion all
worked with a temporary sample record; deletion restored the original three
applications. The dashboard rendered, but Recharts emitted chart sizing
warnings, so its responsive chart layout should be reviewed. No uncaught
browser errors were observed during the route smoke check. The PR preview
completed deployment but requires Vercel sign-in. See
[`../deployment/README.md`](../deployment/README.md) for details.
