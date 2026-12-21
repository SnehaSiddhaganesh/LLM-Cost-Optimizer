# Development Log

This log reconstructs repository development from the current `main` branch and
the implementation present at `HEAD` (`9cbaca1`), as of 2026-12-22. Dates below
are Git commit dates. Each entry names the commit evidence and summarizes only
changes visible in that commit and the current source tree.

The repository also contains agent checkpoint refs dated 2026-12-18. They are
not on `main` and are not treated here as released milestones; the timeline
below follows the commits that make up the current `main` branch.

## 2026-12-18 - Repository foundation and initial user flows

- `b44f4af` established the React/Vite frontend, Express/TypeScript backend,
  root scripts, environment templates, a health endpoint, and initial tests.
- `55e8fd8` added the marketing landing page and its UI components.
- `48d0efe` added manual workload entry, client-side validation, local-storage
  persistence, and related tests.

## 2026-12-19 - Workload extraction and cost calculation

- `0cbfe7a` added the pricing catalog and backend cost-calculation service,
  including provider/model comparisons and workload extraction through Gemini.
- The same commit added the AI extraction route and per-IP rate limiting,
  connected the frontend extraction flow, and introduced backend tests and
  pricing-source documentation.

## 2026-12-20 - Results, reports, and deployment configuration

- `5f2fbdf` added the results dashboard, savings chart, model comparisons, and
  further cost-calculation logic and tests.
- `b1045e2` added report persistence and public report routes, lead capture,
  report email and social-preview support, rate-limit and environment tests,
  Supabase migrations, and the initial GitHub Actions, Render, and Vercel
  configuration.
- These commits establish application and deployment configuration in the
  repository. They do not, by themselves, establish that a production
  deployment or external integration is live.

## 2026-12-21 - Documentation, accessibility, and hardening

- `8bb0826` added the core project documentation, including architecture,
  build, test, pricing, model-tier, prompt, go-to-market, economics, customer
  conversation, landing-copy, metrics, and retrospective files.
- `1b8d37b` added a favicon and crawler configuration and adjusted frontend
  styling.
- `56cb7c6` tightened production environment and API-origin validation,
  updated the configured Gemini model, sanitized report-email error logging,
  added a Supabase migration to harden report RPC search paths, and expanded
  focused tests. It also added deployment setup and status documentation.
- `ba9003a` updated the build, test, and deployment records with CI
  verification information.

## 2026-12-22 - Documentation and TypeScript configuration update

- `9cbaca1` updated `CUSTOMER_CONVERSATIONS.md` and removed `baseUrl` from
  `frontend/tsconfig.app.json`, leaving the `@/*` path mapping in place.
- The customer-conversation document contains placeholder fields for
  substantive participant feedback. The commit proves that the document
  changed; it does not independently verify interview events, consent, or
  feedback. No interview details are treated as development evidence here.

## Evidence limits and current state

- The repository includes Vercel, Render, and Supabase setup files, but
  `DEPLOYMENT.md` records that public URLs and live provider integrations have
  not been verified. This log makes no live-deployment claim.
- Git commits and source files verify repository changes, not external
  customer research, deployed behavior, or provider-account configuration.
- The chronological entries describe changes on `main`; they do not claim
  unrecorded work, results, or milestones.
