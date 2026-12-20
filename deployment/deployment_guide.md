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
| Backend | JSON Server 0.17.4 |
| Database | JSON file |
| Runtime | Node.js 24 |
| Package Manager | npm |
| Frontend Testing | Vitest and React Testing Library |
| Backend Testing | Node.js Test Runner |
| Continuous Integration | GitHub Actions |
| Frontend Hosting | Vercel |
| Proposed Backend Hosting | Render |

## 3. Prerequisites

- Git
- Node.js 24
- npm
- GitHub repository access
- Vercel account for frontend deployment
- Render account if the proposed backend host is approved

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
    |   `-- package-lock.json
    |-- frontend/
    |   |-- react-app/
    |   |   |-- src/
    |   |   |-- index.html
    |   |   `-- vite.config.js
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
| Cloud deployment | Public backend HTTPS origin |

VITE_API_URL is included in the frontend build.

It is a public configuration value, not a secret.

Changing the production API URL requires rebuilding
or redeploying the frontend.

The Vite development proxy is not available on
a static production hosting service.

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

Local CI simulation: PASS.

Remote GitHub Actions execution:
Pending verification after pushing the branch.

## 10. Proposed Backend Deployment on Render

The repository includes:

    render.yaml

This blueprint defines a proposed Node.js web service.

| Setting | Value |
| --- | --- |
| Service Name | zjobapp-api |
| Root Directory | backend |
| Runtime | Node.js |
| Node Version | 24.22.1 |
| Build Command | npm ci |
| Start Command | npm start |
| Health Check Path | /jobs |
| Auto Deploy Trigger | checksPass |

### 10.1 Deployment Procedure

1. Obtain team approval for the backend hosting platform.
2. Connect the GitHub repository to Render.
3. Import the render.yaml blueprint.
4. Review the service configuration and hosting plan.
5. Confirm runtime version availability.
6. Select the intended deployment branch.
7. Create the service.
8. Wait for successful startup and health checks.
9. Copy the public HTTPS service URL.

The backend binds to 0.0.0.0 and uses the PORT
environment variable supplied by the hosting service.

### 10.2 Backend Verification

Open the deployed service URL with:

    /jobs
    /applications

Both endpoints should return JSON responses
with HTTP status 200.

Use demonstration data only.

### 10.3 Database Persistence

JSON Server stores application data in db.json.

If the hosting filesystem is ephemeral, modifications
may be lost after service restarts or redeployment.

Persistent storage or a production database would
be required for durable production data.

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

### 11.2 Deployment Procedure

1. Import the GitHub repository into Vercel.
2. Set the root directory to frontend.
3. Confirm the build settings.
4. Allow access to required repository files outside
   the root directory, including backend/mock-data.json.
5. Open the project environment variable settings.
6. Add VITE_API_URL.
7. Set its value to the actual backend HTTPS origin.
8. Select the intended production branch.
9. Deploy the frontend.
10. Open the generated deployment URL.

No localhost URL should be used for cloud deployment.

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

The Render blueprint requests automatic deployment
after successful CI checks.

Vercel deployment behavior must be configured in
the hosting project settings.

Repository branch protection should require successful
frontend and backend CI checks before merging into main.

These repository and hosting settings require
appropriate administrative permissions.

The deployment configuration is prepared locally,
but automatic cloud deployment has not been activated
or verified.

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

- Confirm the backend service is running.
- Verify VITE_API_URL.
- Confirm that the API URL uses HTTPS in production.
- Check browser network requests and CORS behavior.
- Redeploy after changing environment variables.

### Refreshing a React route returns 404

- Confirm frontend/vercel.json is included.
- Verify the Vercel root directory.
- Check SPA rewrite configuration.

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
| Frontend automated tests | PASS - 55/55 |
| Backend integration tests | PASS - 9/9 |
| Manual smoke checks | PASS - 8/8 |
| API connectivity checks | PASS - 2/2 |
| Dependency audits | 0 reported vulnerabilities |
| Production build | PASS |
| Local CI simulation | PASS |
| GitHub Actions workflow | Configured |
| Vercel configuration | Prepared |
| Render blueprint | Proposed and prepared |
| Remote CI execution | Pending |
| Live frontend deployment | Pending |
| Live backend deployment | Pending |
| Production deployment verification | Pending |

## 18. Conclusion

DevTrack has successfully completed local testing,
dependency verification, production build generation,
and local CI simulation.

The repository contains deployment configuration
and instructions for the proposed cloud architecture.

Live deployment requires team approval, hosting
accounts, remote CI verification, environment
configuration, and post-deployment testing.
