# DevTrack (ZJobApp) — Testing and Quality Assurance Report

## 1. Testing Information

- QA Team Member: Maya Aboamer
- Test Date: December 19, 2026
- Branch: feature/maya-testing-ci-cd
- Operating System: Windows
- Node.js: 24.22.1
- npm: 11.19.1
- Frontend: React 19 and Vite 6.4.6
- Backend: JSON Server 0.17.4
- Testing Framework: Vitest 5.1.2
- Component Testing: React Testing Library
- Backend Testing: Node.js built-in test runner

## 2. Testing Objectives

The objective of this testing cycle is to verify the
integrated React application, REST API communication,
application management functionality, route protection,
form validation, dependency security, and production
build readiness.

## 3. Manual Smoke Testing

| ID | Test Area | Result |
| --- | --- | --- |
| SM-01 | Home page | PASS |
| SM-02 | Authentication | PASS |
| SM-03 | Dashboard | PASS |
| SM-04 | Job Board | PASS |
| SM-05 | Job Details | PASS |
| SM-06 | Application Tracker | PASS |
| SM-07 | Browser console | PASS |
| SM-08 | Network requests | PASS |

Total: 8
Passed: 8
Failed: 0

## 4. API Connectivity Testing

| Endpoint | Expected | Actual | Result |
| --- | --- | --- | --- |
| GET /api/jobs | HTTP 200 | HTTP 200 | PASS |
| GET /api/applications | HTTP 200 | HTTP 200 | PASS |

Both endpoints were accessed through the Vite
development proxy.

## 5. Frontend Automated Testing

Frontend tests are implemented using Vitest,
React Testing Library, jsdom, and user-event.

| Test File | Tests | Passed | Failed |
| --- | ---: | ---: | ---: |
| applications.test.js | 7 | 7 | 0 |
| api.test.js | 12 | 12 | 0 |
| useJobFilters.test.jsx | 8 | 8 | 0 |
| RequireAuth.test.jsx | 3 | 3 | 0 |
| JobCard.test.jsx | 5 | 5 | 0 |
| JobFilters.test.jsx | 8 | 8 | 0 |
| ApplicationForm.test.jsx | 12 | 12 | 0 |
| Total | 55 | 55 | 0 |

### 5.1 Application Utilities

- Supported application statuses.
- Correct status label formatting.

### 5.2 API Service

- API base URL normalization.
- Missing environment configuration.
- GET, POST, PATCH, and DELETE requests.
- JSON request headers.
- Custom request headers.
- HTTP 204 response handling.
- HTTP 404 and 500 error handling.
- Network failure handling.

### 5.3 Job Filtering

- Default filter values.
- Reading filters from URL parameters.
- Updating search and employment filters.
- Default and updated sorting.
- Resetting filters and sorting.
- Preserving unrelated URL parameters.

### 5.4 Protected Routes

- Redirecting unauthenticated users.
- Allowing authenticated users.
- Preserving the originally requested route.

### 5.5 Job Card Component

- Rendering job information.
- Rendering skills and additional details.
- Correct job details link.
- Saving a job.
- Removing a saved job.

### 5.6 Job Filters Component

- Rendering filter controls.
- Search input interaction.
- Employment type selection.
- Experience level selection.
- Workplace type selection.
- Location selection.
- Salary selection.
- Reset filters interaction.

### 5.7 Application Form Component

- Loading state.
- Form rendering.
- Required field validation.
- Future application date rejection.
- Invalid email rejection.
- Follow-up date validation.
- Selecting an existing job.
- URL-based job pre-filling.
- Creating an application.
- Updating an existing application.
- Submission failure handling.
- API loading failure handling.

The application form tests use mocked API and context
functions to verify component behavior independently.

## 6. Backend Integration Testing

Backend integration tests start a separate JSON Server
instance on port 3002 using a temporary copy of db.json.

The original project database is not modified.

| ID | Test | Expected HTTP Status | Result |
| --- | --- | ---: | --- |
| API-01 | Retrieve all jobs | 200 | PASS |
| API-02 | Retrieve a specific job | 200 | PASS |
| API-03 | Retrieve all applications | 200 | PASS |
| API-04 | Create an application | 201 | PASS |
| API-05 | Retrieve created application | 200 | PASS |
| API-06 | Update application details | 200 | PASS |
| API-07 | Update application status | 200 | PASS |
| API-08 | Delete application | 200 | PASS |
| API-09 | Retrieve deleted application | 404 | PASS |

Total: 9
Passed: 9
Failed: 0

The test server is stopped and temporary database
files are removed after execution.

## 7. Dependency Security Audits

| Audit | Reported Vulnerabilities |
| --- | ---: |
| Frontend — all dependencies | 0 |
| Frontend — production dependencies | 0 |
| Backend — all dependencies | 0 |
| Backend — production dependencies | 0 |

Earlier vulnerabilities in the testing dependencies
were addressed by upgrading Vitest and selecting a
compatible jest-dom version.

These results represent npm dependency audit findings
at the time of testing, not a comprehensive application
security assessment.

## 8. Production Build Verification

| Metric | Result |
| --- | --- |
| Build status | PASS |
| Build tool | Vite 6.4.6 |
| Modules transformed | 409 |
| Build duration | 2.70 seconds |
| HTML size | 0.59 kB |
| CSS size | 32.32 kB |
| JavaScript size | 698.21 kB |
| Gzipped JavaScript size | 209.19 kB |
| Output directory | frontend/react-app/dist |

The production build completed successfully using
VITE_API_URL=/api for CI verification.

A deployed frontend requires the actual public API
URL or a correctly configured reverse proxy.

## 9. Continuous Integration

GitHub Actions configuration:

.github/workflows/ci.yml

The workflow contains two independent jobs:

### Frontend Job

1. Checkout repository.
2. Configure Node.js 24.
3. Install dependencies using npm ci.
4. Execute frontend automated tests.
5. Run dependency security audit.
6. Generate production build.
7. Upload the build artifact.

### Backend Job

1. Checkout repository.
2. Configure Node.js 24.
3. Install backend dependencies using npm ci.
4. Execute backend integration tests.
5. Run dependency security audit.

The workflow supports pushes to main and feature
branches, pull requests targeting main, and manual
execution.

Local CI simulation: PASS.
Remote GitHub Actions execution: Pending verification.

## 10. Issues Identified and Resolved

| Issue | Resolution |
| --- | --- |
| Incorrect Vite proxy target | Updated to 127.0.0.1:3001 |
| Testing dependency incompatibility | Selected compatible package versions |
| Vulnerable testing dependencies | Upgraded Vitest and jest-dom |
| Backend test server interruption | Adjusted isolated server startup |
| Windows esbuild file lock | Stopped esbuild and reinstalled dependencies |
| Missing automated CI workflow | Added GitHub Actions configuration |

## 11. Known Warnings and Limitations

- JavaScript bundle exceeds the default 500 kB warning
  threshold. Code splitting is a future optimization.
- React Router produces non-blocking use-client warnings.
- Some transitive dependencies produce deprecation warnings.
- npm reports an esbuild installation-script warning,
  but clean installation, testing, and building succeeded.
- Authentication is a localStorage-based demonstration,
  not production-grade authentication.
- JSON Server does not provide secure per-user authorization.
- Full cross-browser, accessibility, and responsive testing
  were not repeated during this testing cycle.
- Browser-based automated end-to-end testing was not performed.
- Code coverage percentage was not measured.
- Live deployment and remote CI execution remain unverified.

## 12. Final Testing Summary

| Testing Category | Executed | Passed | Failed |
| --- | ---: | ---: | ---: |
| Manual smoke checks | 8 | 8 | 0 |
| API connectivity checks | 2 | 2 | 0 |
| Frontend automated tests | 55 | 55 | 0 |
| Backend integration tests | 9 | 9 | 0 |
| Total | 74 | 74 | 0 |

Automated tests: 64/64 passed.
Overall recorded checks: 74/74 passed.
Recorded check pass rate: 100%.
Reported dependency vulnerabilities: 0.
Production build: Successful.

The pass rate applies only to the executed checks
and does not represent 100% source-code coverage.

## 13. Reproducing the Tests

From the repository root:

### Frontend

    cd frontend
    npm ci
    npm test
    npm audit --audit-level=high
    VITE_API_URL=/api npm run build

### Backend

    cd backend
    npm ci
    npm audit --audit-level=high
    cd ..
    node --test tests/api.test.cjs

Stop running development servers before performing
clean installations on Windows.

## 14. Conclusion

The integrated DevTrack application successfully passed
all recorded local testing checks. The automated test
suite, dependency audits, production build, and local
CI simulation demonstrate readiness for remote CI
verification and course-demo deployment preparation.

Production deployment and production-grade security
are outside the verified scope of this testing cycle.
