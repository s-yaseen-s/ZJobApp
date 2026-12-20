# DevTrack (ZJobApp) — Deployment and CI/CD Guide

## 1. Overview

DevTrack is a React-based job application tracking
system connected to a JSON Server REST API.

This guide describes local setup, production builds,
continuous integration, and the proposed cloud
deployment configuration.

Prepared by: Maya Aboamer
Date: December 19, 2026
Branch: feature/maya-testing-ci-cd

## 2. Technology Stack

| Component | Technology |
| --- | --- |
| Frontend | React 19 |
| Build Tool | Vite 6.4.6 |
| Routing | React Router |
| Local API | JSON Server 0.17.4 |
| Local Database | JSON file |
| Cloud API | Cloudflare Pages Function |
| Cloud Database | Cloudflare D1 |
| Runtime | Node.js 24 |
| Package Manager | npm |
| Frontend Testing | Vitest and React Testing Library |
| Backend Testing | Node.js Test Runner |
| Continuous Integration | GitHub Actions |
| Cloud Hosting | Cloudflare Pages |
| Existing Preview | Vercel (API route unverified) |

## 3. Prerequisites

- Git
- Node.js 24
- npm
- GitHub repository access
- Cloudflare account for deployment (do not enter payment details if requested)
- GitHub account access to connect the repository to Pages

Verify the local environment:

    node --version
    npm --version
    git --version

## 4. Repository Structure

    ZJobApp/
    |-- .github/
    |   `-- workflows/
    |       `-- ci.yml
    |-- backend/
    |   |-- db.json
    |   |-- package.json
    |   |-- package-lock.json
    |   `-- scripts/
    |       `-- generate-d1-seed.cjs
    |-- frontend/
    |   |-- react-app/
    |   |   |-- public/
    |   |   |   `-- _routes.json
    |   |   |-- src/
    |   |   |-- index.html
    |   |   `-- vite.config.js
    |   |-- functions/
    |   |   `-- api/[[path]].js
    |   |-- migrations/
    |   |   |-- 0001_schema.sql
    |   |   `-- 0002_seed.sql
    |   |-- package.json
    |   |-- package-lock.json
    |   |-- vitest.config.mjs
    |   `-- vercel.json
    |-- tests/
    |   |-- api.test.cjs
    |   `-- manual_test_report.md
    |-- deployment/
    |   `-- deployment_guide.md
    `-- render.yaml

## 5. Local Development Setup

### 5.1 Clone the Repository

    git clone https://github.com/s-yaseen-s/ZJobApp.git
    cd ZJobApp

### 5.2 Start the Backend

Open the first terminal:

    cd backend
    npm ci
    npm run dev

The backend runs at:

    http://127.0.0.1:3001

Available API endpoints:

    GET    /jobs
    GET    /jobs/:id
    GET    /applications
    GET    /applications/:id
    POST   /applications
    PATCH  /applications/:id
    DELETE /applications/:id

### 5.3 Configure the Frontend

Open a second terminal from the repository root:

    cd frontend
    npm ci
    cp react-app/.env.example react-app/.env.local

For Git Bash, configure the local API proxy:

    printf 'VITE_API_URL=/api\n' > react-app/.env.local

Start the frontend:

    npm run dev

Open:

    http://localhost:5173

The Vite development proxy forwards /api requests
to http://127.0.0.1:3001.

The .env.local file must not be committed.

## 6. Environment Configuration

| Environment | VITE_API_URL |
| --- | --- |
| Local development | /api |
| Automated tests | /api |
| CI build verification | /api |
| Cloudflare Pages | /api (same-origin Pages Function) |

VITE_API_URL is included in the frontend build.

It is a public configuration value, not a secret.

Changing the production API URL requires rebuilding
or redeploying the frontend.

The Vite development proxy is not available in production. Cloudflare Pages
serves the API through `frontend/functions/api/[[path]].js`.

## 7. Automated Testing

### 7.1 Frontend Tests

From the repository root:

    cd frontend
    npm ci
    npm test

Expected result from the verified testing cycle:

    Test Files: 7 passed
    Tests: 55 passed

### 7.2 Backend Integration Tests

From the repository root:

    cd backend
    npm ci
    cd ..
    node --test tests/api.test.cjs

Expected result:

    Tests: 9
    Passed: 9
    Failed: 0

The backend test suite uses an isolated temporary
database and port 3002.

### 7.3 Dependency Security Audits

Run in both frontend and backend directories:

    npm audit
    npm audit --omit=dev

Both dependency audits reported zero vulnerabilities
during the December 19, 2026 testing cycle.

## 8. Production Build

From the frontend directory:

    VITE_API_URL=/api npm run build

Generated files:

    frontend/react-app/dist/index.html
    frontend/react-app/dist/assets/

This command verifies build compilation.

For a functional production build, replace /api
with the actual public API origin unless the hosting
environment provides an appropriate reverse proxy.

For a local production preview with the backend running:

    VITE_API_URL=http://127.0.0.1:3001 npm run build
    npm run preview

## 9. Continuous Integration

Workflow file:

    .github/workflows/ci.yml

The workflow is configured to run on:

- Pushes to main.
- Pushes to feature branches.
- Pull requests targeting main.
- Manual workflow execution.

### 9.1 Frontend CI Job

1. Checkout source code.
2. Set up Node.js 24.
3. Restore npm dependency cache.
4. Install dependencies using npm ci.
5. Run frontend automated tests.
6. Audit dependencies.
7. Build the frontend.
8. Upload the generated build artifact.

### 9.2 Backend CI Job

1. Checkout source code.
2. Set up Node.js 24.
3. Restore npm dependency cache.
4. Install backend dependencies.
5. Execute backend integration tests.
6. Audit backend dependencies.

Both jobs must succeed for the overall workflow
to report success.

The audit steps fail for high or critical
dependency vulnerabilities.

### 9.3 Build Artifact

Artifact name:

    zjobapp-frontend-build

Retention period:

    14 days

The artifact is intended for build verification.
It is not a live deployment.

### 9.4 CI Verification Status

Local test results are recorded in `docs/bonus-testing.pdf`.
The latest recorded remote run is `50641342350`; both jobs failed and
the available log endpoint returned 404. Its cause is unknown. A successful
remote run still needs to be recorded.

## 10. Cloudflare Pages and D1 Deployment

The recommended no-subscription deployment uses the React frontend and Pages
Function from the `frontend` directory, with D1 storing jobs and applications.
The Function is in `frontend/functions/api/[[path]].js`; its D1 binding name is
`DB`. The schema and sample data are in `frontend/migrations/`.

The project is live at `https://zjobapp.pages.dev`. The homepage and
`/jobs/job-2` return the React app shell, and GET `/api/jobs` and
`/api/applications` return the expected seeded 7 and 3 records. Browser UI
rendering and live CRUD operations still need verification.

1. Create a D1 database named `devtrack-db`.
2. Execute `0001_schema.sql` and then `0002_seed.sql` in the D1 SQL console.
3. Connect the GitHub repository to a Cloudflare Pages project with root
   directory `frontend`, build command `npm ci && npm run build`, and output
   directory `react-app/dist`.
4. Under the Pages project's **Settings → Bindings → Add → D1 database
   bindings**, bind the D1 database as `DB` for both Production and Preview as
   needed.
5. Deploy, then verify `/api/jobs`, `/api/applications`, and application
   create/update/delete operations.

Cloudflare signup requirements may vary. If a payment card is requested, stop;
do not subscribe for this course demo. The API has no server-enforced
authentication, so use sample data only.

The existing Render blueprint is not a verified deployment and should not be
used if its setup flow asks for billing information. See `deployment/README.md`
for current status and step-by-step deployment details.

## 11. Frontend Deployment on Vercel

The repository includes:

    frontend/vercel.json

### 11.1 Project Configuration

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Root Directory | frontend |
| Install Command | npm ci |
| Build Command | npm run build |
| Output Directory | react-app/dist |
| Node.js Version | 24.x |

### 11.2 Deployment Status

Vercel remains an existing preview option, but its API rewrite still points to
the unprovisioned Render service. The Cloudflare Pages deployment is the
recommended target for the integrated frontend and API. Do not report either
as fully verified until its live API and React routes pass the checks in
`deployment/README.md`.

### 11.3 React Router Support

The Vercel configuration rewrites application
routes to index.html.

React Router then handles the requested route.

This supports direct navigation and refreshes on
routes such as:

    /jobs
    /dashboard
    /tracker
    /saved-jobs
    /profile

Protected routes continue to use the existing
RequireAuth component.

## 12. Continuous Delivery and Deployment

The intended workflow is:

    Feature branch
        -> Pull request
        -> GitHub Actions CI
        -> Successful checks
        -> Review and merge
        -> Hosting deployment
        -> Post-deployment verification

Cloudflare Pages deploys the connected GitHub branch independently of the
repository's blocked GitHub Actions workflow. The production build is
successful and the D1 binding is configured; browser CRUD verification remains.

Repository branch protection should require successful
frontend and backend CI checks before merging into main.

These repository and hosting settings require
appropriate administrative permissions.

The Cloudflare deployment configuration is prepared locally but has not been
activated or verified. The last recorded GitHub Actions run was blocked before
jobs started by an account billing restriction; it did not report test failures.

## 13. Post-Deployment Verification Checklist

- [ ] Backend health check succeeds.
- [ ] GET /jobs returns HTTP 200.
- [ ] GET /applications returns HTTP 200.
- [ ] Frontend homepage loads.
- [ ] Job Board retrieves jobs.
- [ ] Job Details displays the selected job.
- [ ] Authentication demonstration works.
- [ ] Dashboard loads.
- [ ] Application creation works.
- [ ] Application editing works.
- [ ] Application status updates work.
- [ ] Application deletion works.
- [ ] Direct route refresh works.
- [ ] Browser console has no blocking errors.
- [ ] Network requests use the public HTTPS API.
- [ ] Cross-origin API requests succeed.

These checks must be performed after actual deployment.

## 14. Troubleshooting

### Frontend cannot connect to the API

- Confirm the D1 database is bound as `DB` in Cloudflare Pages.
- Verify VITE_API_URL.
- Confirm the Pages Function is deployed and `/api/*` routes are enabled.
- Check browser network requests for API errors.
- Redeploy after changing the build or Pages settings.

### Refreshing a React route returns 404

- Confirm the Pages project's root directory is `frontend`.
- Confirm the output directory is `react-app/dist`.
- Check the Cloudflare Pages SPA fallback.

### Windows npm ci fails with EPERM

- Stop running development servers.
- Check for running esbuild processes.
- Release the file lock.
- Remove the incomplete node_modules directory.
- Run npm ci again.

Do not delete package-lock.json as a workaround.

### Vitest or Vite command is not recognized

Confirm that npm ci completed successfully.

An interrupted installation may leave node_modules
incomplete.

### Backend application data disappears

Check whether the hosting filesystem is ephemeral.

JSON Server is intended for demonstration purposes.

## 15. Rollback Strategy

If a deployment introduces a regression:

1. Identify the last verified working commit.
2. Review CI and deployment logs.
3. Restore the previous successful hosting deployment
   where supported.
4. Revert the faulty changes through Git.
5. Run CI again.
6. Redeploy the corrected version.
7. Repeat post-deployment verification.

Rolling back application code does not necessarily
restore modified database contents.

## 16. Security and Known Limitations

- Authentication uses localStorage for demonstration.
- JSON Server does not enforce per-user authorization.
- The public API must not contain sensitive user data.
- Dependency audits do not guarantee application security.
- VITE-prefixed environment variables are public.
- Real secrets must not be committed to Git.
- Persistent production database storage is not configured.
- Full browser end-to-end testing has not been performed.
- The JavaScript bundle size warning remains non-blocking.
- Remote CI and live deployment require verification.

## 17. Final Deployment Readiness Status

| Item | Status |
| --- | --- |
| Frontend automated tests | PASS - 62/62 |
| Backend integration tests | PASS - 9/9 |
| Manual smoke checks | PASS - 8/8 |
| API connectivity checks | PASS - 2/2 |
| Dependency audits | 0 reported vulnerabilities |
| Production build | PASS |
| Local CI simulation | PASS |
| GitHub Actions workflow | Configured |
| Vercel configuration | Existing; API rewrite unverified |
| Render blueprint | Prepared but not provisioned |
| Cloudflare Pages Function and D1 schema | Deployed; GET endpoints verified |
| Remote CI execution | Pending |
| Live frontend deployment | PASS - https://zjobapp.pages.dev |
| Live API reads | PASS - 7 jobs, 3 applications |
| Browser UI and CRUD verification | Pending |

## 18. Conclusion

DevTrack has successfully completed local testing,
dependency verification, production build generation,
and local CI simulation.

The repository contains the Cloudflare Pages Function, D1 migrations, and
deployment instructions for the recommended cloud architecture.

The deployment is live and API reads are verified. Finish browser rendering,
application CRUD, and remote CI verification before calling the deployment
fully verified.
