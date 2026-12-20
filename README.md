# DevTrack — Developer Job Application Tracker

DevTrack is a modern, responsive web application designed to empower software developers to manage, track, and optimize their job application process in one centralized workspace.

## Bonus Features Implemented

| Track | Implementation files | TA verification |
| --- | --- | --- |
| Track 1 — Performance | `frontend/react-app/src/App.jsx`, `frontend/react-app/src/pages/JobBoard.jsx` | Verify route chunks in `frontend/react-app/dist/assets`; compare the initial entry bundle with the measurements in [`docs/bonus-performance.pdf`](docs/bonus-performance.pdf). |
| Track 2 — Custom Hooks | `frontend/react-app/src/hooks/useJobFilters.js`, `frontend/react-app/src/hooks/useDebouncedValue.js` | Change job filters and sort order; verify the URL updates, then inspect the hook tests under `tests/frontend/`. |
| Track 3 — Rich Interactive UX | `frontend/react-app/src/pages/InteractiveBoard.jsx`, `frontend/react-app/src/components/BoardApplicationForm.jsx`, `frontend/react-app/src/context/ThemeContext.jsx`, `frontend/react-app/src/components/QuickSearch.jsx`, `frontend/react-app/src/components/AppLayout.jsx`, `frontend/react-app/src/App.jsx` | Follow the steps below. |
| Track 4 — Testing and CI | `tests/frontend/`, `frontend/react-app/src/tests/`, `.github/workflows/ci.yml` | Run `cd frontend; npm test`; see [`docs/bonus-testing.pdf`](docs/bonus-testing.pdf) for local results and remote CI status. |

### Track 3: verification steps

1. Start JSON Server and the React app using the installation instructions below. Set `VITE_API_URL` in `frontend/react-app/.env.local`, sign in with the demo login, then choose **Board** or open `/tracker/board`.
2. Drag the **Move** handle of an application into a different status column. The card moves immediately; refresh to verify that the PATCH request persisted its status. Keyboard: focus a Move button, press Enter/Space, choose a destination with the arrow keys, then press Enter/Space to drop (Esc cancels). On touch devices use the status dropdown.
3. Add an application using the inline form, edit it using **Edit**, then delete it using **Delete** and confirm. The board updates immediately while POST/PATCH/DELETE is pending. Refresh to verify persistence.
4. To verify rollback, first load the board, then stop only JSON Server (keep Vite running). Attempt to move, add, edit or delete an application: the previous state is restored and a dismissible error toast appears. Restart the API and retry. Browser DevTools network throttling can make the optimistic state easier to observe before the response arrives.
5. Toggle Light/Dark in the navbar, navigate between pages and refresh: the Theme Context persists the selected preference in localStorage.
6. Press Ctrl+K (Cmd+K on macOS), type a page name, select a matching result, or press Esc to close the modal. The Search button also opens the same dialog.

The board uses the same REST API and status values as the Phase 4 application tracker. No new packages are required. It is an additional view; the existing tracker and add/edit pages are not replaced.

### Track 1 and Track 2: verification

The app lazily loads route pages behind a `Suspense` fallback. The production build splits page modules into separate chunks; the performance evidence records the entry-chunk size before and after the change. Job filtering and sorting are memoized, and the URL-backed `useJobFilters` hook is paired with the documented `useDebouncedValue` hook. Run the frontend test suite to verify their behavior.

### Track 4: verification and outstanding evidence

Run `npm test` from `frontend` and `node --test tests/api.test.cjs` from the repository root. Frontend component and hook tests are in the root `tests/frontend/` directory, alongside the existing app tests. GitHub Actions is configured in `.github/workflows/ci.yml`; the latest recorded remote run is not green, so do not claim remote CI passed until a new successful run is available. The course report and full-length demo must be written and presented by the team.

## 🎨 Figma Design

[View the DevTrack design in Figma](https://www.figma.com/design/VJIFNvJ0dFARc8ZhddjTHG/Untitled?node-id=0-1&t=UHMgS4RdxtFNrRh1-1)

## 👥 Team Members & Roles

| Team Member | GitHub Profile | Primary Contributions & Assigned Pages | 
| ----- | ----- | ----- | 
| **Yaseen S.** | [@s-yaseen-s](https://github.com/s-yaseen-s) | React landing, authentication, and profile pages; shared account state and localStorage persistence. |
| **Shehab M.** | [@s-shehabmadgdy-rrr](https://github.com/s-shehabmadgdy-rrr) | Dashboard Page (`dashboard.html`), Job Board Page (`job-board.html`). | 
| **Mariam** | [@Mar1am574](https://github.com/Mar1am574) | Job Details View (`job-details.html`), Saved Jobs Page (`saved-jobs.html`). | 
| **Maya** | [@MAYA-P-code](https://github.com/MAYA-P-code) | Add/Edit Application Page (`add-application.html`), Application Tracker Pipeline Page (`tracker.html`). | 

## 📂 Repository Structure

```text
ZJobApp/
├── docs/                      # Design artifacts, UX rationale, and wireframe specs
│   ├── wireframes.md          # Desktop & mobile wireframe blueprints
│   ├── design-rationale.md    # Typography, color system, and layout choices
│   └── accessibility.md       # WCAG 2.1 AA accessibility guidelines & notes
├── frontend/                  # Web application source files
│   ├── react-app/              # Phase 3 React SPA (Phase 2 HTML pages remain as references)
│   │   ├── index.html
│   │   └── src/                # React app, routes, shared layout, and pages
│   ├── dist/                  # Compiled output stylesheet (output.css)
│   ├── src/                   # Source CSS directives (input.css)
│   ├── index.html       # Landing page entry point
│   ├── dashboard.html         # Application metrics & pipeline dashboard
│   ├── job-board.html         # Developer job feed with filter controls
│   ├── job-details.html       # Individual job posting & requirements view
│   ├── saved-jobs.html        # Bookmarked job collection
│   ├── add-application.html   # Add/Edit application logging form
│   ├── tracker.html           # Application tracking pipeline
│   ├── login.html             # Authentication portal
│   ├── register.html          # New user registration screen
│   ├── profile.html           # Developer profile & settings
│   ├── package.json           # Node dependencies & script configurations
│   └── tailwind.config.js     # Custom Tailwind theme extensions
├── backend/                   # Structured mock data feeds
│   ├── jobs.json              # Available positions feed
│   └── mock-data.json         # User metrics, applications, and tracker data
├── tests/                     # QA testing artifacts
│   └── manual-test-report.md  # Responsive, cross-browser, and usability test matrix
├── deployment/                # Hosting & deployment documentation
│   └── deployment-guide.md    # Deployment steps and environment configuration
└── README.md                  # Main repository documentation
```

## 🖥️ Platform Pages Overview

 1. **Landing Page (`frontend/index.html`):** Marketing hero section, feature highlights, and clear call-to-actions (Built by **Yaseen**).

 2. **Dashboard (`frontend/dashboard.html`):** Main tracking dashboard displaying metrics, analytics, and active application stages (Built by **Shehab**).

 3. **Job Board (`frontend/job-board.html`):** Searchable job feed with filtering by location, workplace type, and experience level (Built by **Shehab**).

 4. **Job Details (`frontend/job-details.html`):** Comprehensive view of individual job descriptions, requirements, responsibilities, and direct application triggers (Built by **Mariam**).

 5. **Saved Jobs (`frontend/saved-jobs.html`):** Grid/list view of bookmarked job listings for quick access and tracking (Built by **Mariam**).

 6. **Add / Edit Application (`frontend/add-application.html`):** Form interface to manually log or edit application details, status tags, and notes (Built by **Maya**).

 7. **Application Tracker (`frontend/tracker.html`):** Pipeline view to monitor active job application stages and progress (Built by **Maya**).

 8. **Login (`frontend/login.html`):** Authentication portal for existing users (Built by **Yaseen**).

 9. **Register (`frontend/register.html`):** User onboarding form to create a new DevTrack account (Built by **Yaseen**).

10. **Profile & Settings (`frontend/profile.html`):** User profile options, target roles, contact details, and preferences (Built by **Yaseen**).

## 🛠️ Tech Stack & Tooling

* **Markup:** Semantic HTML5 (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`).

* **Styling:** [Tailwind CSS v3](https://tailwindcss.com/) using a local Node.js compilation pipeline.

* **Icons:** [Heroicons](https://heroicons.com/) SVGs embedded directly for optimal performance and customization.

* **Data Format:** JSON mock datasets (`backend/jobs.json` & `backend/mock-data.json`).

## 🚀 Local Installation & Build Instructions

### Prerequisites

Make sure you have Node.js 18 or higher and npm installed on your system.

### Build Steps

1. **Clone the repository** and open it in two terminals, both starting at the repository root:

   ```bash
   git clone https://github.com/s-yaseen-s/ZJobApp.git
   cd ZJobApp
   ```

2. **Install and start the mock API** in the first terminal:

   ```bash
   cd backend
   npm install
   npm run dev
   ```

   The API serves jobs at `http://localhost:3001/jobs` and applications at
   `http://localhost:3001/applications`.

3. **Install frontend dependencies, configure the API URL, and run React** in the second terminal:

   ```powershell
   cd frontend
   npm install
   cd react-app
   Copy-Item .env.example .env.local
   cd ..
   npm run dev
   ```

   `VITE_API_URL` in `frontend/react-app/.env.local` selects the API base URL; `/api` is the default.
   Vite runs the React app from `frontend/react-app`; the Phase 2 HTML prototype
   remains in `frontend/` as a design reference.

4. **Create and preview a production build** (from `frontend`):

   ```bash
   npm run build
   npm run preview
   ```

5. **Optional — rebuild the legacy static prototype stylesheet** (from `frontend`):

   ```bash
   npm run dev:legacy-css
   ```

## React Routes and Phase 4 API

The React app uses React Router. The home page, job board, and job details are public. Dashboard, saved jobs, tracker, application forms, and profile routes require the simulated local authentication flow. Unauthenticated users are returned to their requested route after signing in.

The local JSON Server database is in `backend/db.json`. It exposes `/jobs` and `/applications`; applications support GET, POST, PATCH, and DELETE. The shared `frontend/react-app/src/services/api.js` helper reads `VITE_API_URL` (default `/api`) and reports network and HTTP errors. In local development, Vite proxies `/api` to JSON Server. The no-subscription deployment path is Cloudflare Pages with a Pages Function backed by D1; the API keeps the same `/api/*` contract and is same-origin with the frontend.

The Vercel frontend is deployed at [zjobapp.vercel.app](https://zjobapp.vercel.app),
but its current `/api/jobs` response is the SPA document instead of JSON. The
PR preview is protected by Vercel sign-in. Render was not deployed because its
signup flow requested billing details. Cloudflare configuration and setup
steps are documented in [`deployment/README.md`](deployment/README.md).
Cloudflare Pages is live at [zjobapp.pages.dev](https://zjobapp.pages.dev);
the homepage and a direct React route return the app shell, and its API returns
the seeded 7 jobs and 3 applications. Browser-rendered UI and application CRUD
still need verification. GitHub Actions is presently blocked by an account
billing restriction, not by failed tests. The login flow is a course-demo
simulation, not production authentication; the API is writable without
authentication and must only contain sample data.