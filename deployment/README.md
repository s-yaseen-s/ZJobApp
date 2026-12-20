# DevTrack deployment status

## Current status

Cloudflare Pages is live at `https://zjobapp.pages.dev`, deployed from
`feature/phase4-completion-bonuses`. The homepage and a direct React route
return the app shell; `/api/jobs` and `/api/applications` return JSON with 7
jobs and 3 applications. The job board, job details, tracker, and other main
routes have been checked in the browser. Live application create, inline status
update, edit, and delete were verified with a temporary sample record; it was
deleted afterward and the original three applications remain. The dashboard
rendered, though Recharts emitted chart sizing warnings during an earlier
check.

| Service | Configuration | Verified live URL |
| --- | --- | --- |
| Cloudflare Pages | React frontend and `/api/*` Pages Function; D1 binding `DB` | [https://zjobapp.pages.dev](https://zjobapp.pages.dev) |
| Vercel | Existing frontend deployment | [https://zjobapp.vercel.app](https://zjobapp.vercel.app) serves the React shell, but `/api/jobs` returns the app HTML instead of JSON |
| PR preview | PR #21 Vercel deployment | Ready, but requires Vercel sign-in |

The latest GitHub Actions run (`50646888629`) did not start either job because
GitHub reported that the account is locked due to a billing issue. This is an
account restriction, not a test failure. The repository is public and the
workflow uses standard GitHub-hosted runners. Local test results are recorded
in `docs/bonus-testing.pdf`.

## Cloudflare Pages setup

Cloudflare's Free plan has a free usage allowance for Pages, Workers, and D1.
Account signup requirements can vary; if Cloudflare asks for a payment card,
stop and do not subscribe.

The live project was configured as follows:

1. Create a D1 database named `devtrack-db` in the Cloudflare dashboard.
2. In the D1 SQL console, execute `frontend/migrations/0001_schema.sql`, then
   `frontend/migrations/0002_seed.sql`.
3. Connect the `s-yaseen-s/ZJobApp` GitHub repository to a new Cloudflare Pages
   project. Set the project root to `frontend`, build command to
   `npm ci && npm run build`, and output directory to `react-app/dist`.
4. In the Pages project's **Settings → Bindings → Add → D1 database
   bindings**, add a binding named `DB` and select `devtrack-db`. Add the
   binding to both Production and Preview environments if both are enabled.
5. Deploy the branch containing the Pages Function and migrations.
6. Bind the D1 database as `DB`, then redeploy so the binding is active.
7. Verify `/api/jobs` and `/api/applications` return JSON, then use the app to
   create, update, and delete an application.

The Pages Function is in `frontend/functions/api/[[path]].js`. The frontend
already uses `/api` by default, so the Pages frontend and API are same-origin.
`frontend/react-app/public/_routes.json` limits Function invocations to `/api/*`.
The SQL migrations seed D1 from `backend/db.json`; if that seed data changes,
regenerate the seed migration from the repository root with
`node backend/scripts/generate-d1-seed.cjs`.

The API has no server-enforced authentication, matching the existing course
demo. Use sample data only; never store real personal information.

## Render and Vercel status

The Render blueprint in `render.yaml` remains an unverified fallback. The
Render service was not created, and the current signup flow asks for billing
details, so do not proceed there.

The existing Vercel deployment is not the recommended target for the new
Pages Function. Vercel's `/api` rewrite still points to the unprovisioned
Render hostname; keep using Vercel only as the existing preview until the
Cloudflare Pages deployment is verified.

## Post-deployment verification

- [x] Cloudflare Pages homepage and `/jobs/job-2` return the React app shell.
- [x] Pages `/api/jobs` and `/api/applications` return JSON (7 jobs, 3 applications).
- [x] The Job Board displays API data; search and job details were checked in the browser.
- [x] Create, edit, change status, and delete an application using sample data; the temporary record was removed.
- [ ] Confirm browser console and network panel show no API errors.
- [x] Record the verified Cloudflare Pages URL in the table above.
