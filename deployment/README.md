# DevTrack deployment status

## Current status

The Render blueprint and Vercel project configuration are in the repository,
but neither cloud deployment has been provisioned and verified. Do not present
the default Render hostname or a Vercel URL as live until both are checked in
their dashboards.

| Service | Configuration | Verified live URL |
| --- | --- | --- |
| API | Render blueprint in `render.yaml` (`zjobapp-api`) | Pending deployment |
| Frontend | Vercel configuration in `frontend/vercel.json` | Pending verification |

The last recorded GitHub Actions run (run `50641342350`, commit `afce27c`)
failed in both jobs. The available log endpoint returned 404, so the cause is
unknown. Local test results are recorded in `docs/bonus-testing.pdf`.

## Provision Render API

1. Sign in to Render with the project owner's account and connect the
   `s-yaseen-s/ZJobApp` GitHub repository.
2. Create a Blueprint instance from the repository root and select
   `render.yaml`.
3. Use the `zjobapp-api` service definition and its configured Node runtime,
   build command, start command, and `/jobs` health check. Do not add a paid
   plan or billing details for this course demo.
4. Wait for the service to become healthy. Record the actual HTTPS origin from
   the Render dashboard.
5. Verify `GET /jobs` and `GET /applications` return JSON with HTTP 200.
6. If Render assigns a hostname other than
   `https://zjobapp-api.onrender.com`, update the API rewrite in
   `frontend/vercel.json` to the actual origin before deploying the frontend.

The JSON Server database is a writable demo file, not a production database.
Use only sample data; application changes may be lost on restart or redeploy.
The project has simulated local authentication and the API has no
server-enforced authorization.

## Deploy the Vercel frontend

1. Import the repository in Vercel and set the project root to `frontend`.
2. Keep the configured install command, build command, and output directory
   from `frontend/vercel.json`.
3. Confirm that the `/api/:path*` external rewrite points to the actual Render
   origin and appears before the SPA catch-all rewrite.
4. Deploy the intended branch after the API is healthy.
5. Record the actual Vercel production URL here and in the root README only
   after confirming it loads the app.

`VITE_API_URL` defaults to `/api`. Local Vite development proxies that path to
JSON Server on port 3001; Vercel forwards it to Render.

## Post-deployment verification

- [ ] Render `/jobs` and `/applications` return JSON and HTTP 200.
- [ ] Vercel homepage, `/jobs`, and a direct React route refresh load.
- [ ] The Job Board displays API data and its browser requests return JSON.
- [ ] Create, edit, change status, and delete an application using sample data.
- [ ] Confirm browser console and network panel show no API errors.
- [ ] Record the verified Render and Vercel URLs in the table above.
