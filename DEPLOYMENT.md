# Deployment setup and status

## Verified status

**No public deployment has been verified.** This repository does not contain a verified Vercel frontend URL, Render API URL, or Supabase project connection. The Vercel and Render configuration files are templates; they do not prove that a provider project exists or that a deployment succeeded.

| Resource         | Target                | Current verified value                                                                                                                                                              |
| ---------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend         | Vercel                | Not deployed / URL unavailable                                                                                                                                                      |
| Backend          | Render                | Not deployed / URL unavailable                                                                                                                                                      |
| API health check | Render `/api/health`  | Not publicly reachable / no live response verified                                                                                                                                  |
| Database         | Supabase              | No production connection verified; migrations not confirmed applied                                                                                                                 |
| AI extraction    | Gemini                | No live API key or provider call verified                                                                                                                                           |
| Email            | Resend                | No live API key, sender-domain verification, or delivery verified                                                                                                                   |
| Lighthouse       | Public HTTPS frontend | Not run; no live frontend URL                                                                                                                                                       |
| GitHub Actions   | GitHub                | Run [50744838261](https://github.com/SnehaSiddhaganesh/LLM-Cost-Optimizer/actions/runs/50744838261) passed for published commit `1b8d37b`; current worktree changes are not covered |

No secrets or deployment URLs are documented here unless they have been independently verified.

## Provider configuration

### Supabase

Apply the SQL files in `supabase/migrations/` in timestamp order to the intended production project. Review the SQL and verify each migration succeeds before proceeding. The migrations create the report/lead tables and service-role RPCs, then the atomic UTC-day AI spend ledger.

Configure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` only in the Render backend's secret environment. Never expose a service-role key to the frontend, a `VITE_` variable, source control, or client logs. Confirm RLS and function grants in the Supabase dashboard after applying the migrations.

### Render backend

Create a web service using `render.yaml` with the repository root as the blueprint source and `backend` as the service root. The configured build and start commands are `npm ci && npm run build` and `npm start`; the Render health check path is `/api/health`.

Set these values in Render's environment dashboard, not in the repository:

- `CORS_ORIGIN`: exact public Vercel origin(s), without a path or trailing slash
- `FRONTEND_URL`: public frontend origin
- `API_PUBLIC_URL`: public Render API origin
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`: sender address verified by Resend

The blueprint sets non-secret limits and rates. The current Gemini model default is `gemini-3.5-flash-lite`; its configured AI spend rates are `$0.0003` input and `$0.0025` output per 1,000 tokens. Recheck these against Google's official pricing before changing them. Configure an independent Google provider quota/budget as well.

### Vercel frontend

Create a project with `frontend` as its root directory. The Vercel configuration builds with `npm run build`, serves `dist`, and rewrites SPA routes to `index.html` for direct navigation and refreshes.

Set `VITE_API_URL` in the Vercel project environment to the actual Render API origin, with no trailing slash. The production frontend rejects a missing, non-HTTPS, path-based, or trailing-slash value instead of silently sending API requests to the Vercel origin. This value is public and is compiled into the frontend; do not put any API keys or Supabase credentials in it. After deployment, set `CORS_ORIGIN`, `FRONTEND_URL`, and `API_PUBLIC_URL` in Render to the exact deployed origins and redeploy the backend.

## Safe release verification

Complete these checks against the actual deployed services before announcing a release:

1. Confirm `/api/health` returns HTTP 200 JSON with `status: "ok"`. This is a liveness check only; it does not test database or provider connectivity.
2. From the browser's real Vercel origin, test CORS preflight and API calls to the Render origin.
3. Use a disposable workload to create a report, open its public UUID report and social share preview, and verify the OG image route.
4. Confirm the public report and OG metadata contain no lead email, company, job role, or spending-band fields.
5. Test Gemini extraction with an authorized provider key and confirm the corresponding Supabase daily ledger reservation/settlement. Do not use a production API key in local logs.
6. Submit a controlled report email to an address you own and confirm Resend accepts it and the email arrives. Do not run repeated tests that could contact real users.
7. Verify the AI IP limit, lead/report limits, and database spend cap without using real billable requests where possible. The IP limiters are in-memory per backend process; add a shared gateway limiter before scaling across multiple instances.
8. Run Lighthouse against the actual public HTTPS frontend URL and record the real Performance, Accessibility, Best Practices, and SEO results here.
9. Verify the latest GitHub Actions run for the commit being released.

Do not treat a successful local test, health response, or deployment configuration as evidence that these live integrations work.

## Environment variable handling

Local development templates are `backend/.env.example` and `frontend/.env.example`. Copy them to ignored `.env` files locally and provide values only through a secure secrets manager or provider dashboard. Never commit `.env` files or paste production credentials into issues, chat, source code, or build logs.

See the environment-variable table and Supabase migration instructions in [README.md](./README.md).

## Known blockers and limitations

- Vercel, Render, Supabase, Gemini, and Resend account authorization and production configuration are not available in this worktree; deployment cannot be completed or truthfully verified without them.
- No production URLs, CORS origin, report, Gemini call, Resend delivery, or Supabase query can be reported yet.
- The exact six Credex MVP requirements cannot be checked: no assignment PDF or six-item specification was found in the repository.
- Actual customer interview evidence was not supplied in a verifiable form. `CUSTOMER_CONVERSATIONS.md` currently contains simulated scenarios and unverified example quotes; they are not evidence of interviews and must not be published as real research.
- Open-weight entries have no single official hosted-inference price and intentionally return unavailable cost values.
- Model tiers and quality floors are application heuristics; no task-specific benchmark results are present.
- The repository's 68 automated tests mock external services. They do not prove production database or provider integration.
- Local quality checks passed on Node 22.16.0, while the project declares Node 24.15 or later in the 24.x line. Validate again on the declared runtime.
- The Git history currently contains commits on four dates: 2026-12-18, 2026-12-19, 2026-12-20, and 2026-12-21. A fifth distinct commit date must come from genuine future work; do not backdate or create an empty commit to satisfy the requirement.
