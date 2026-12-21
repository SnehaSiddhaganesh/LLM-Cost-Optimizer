# LLM Cost Optimizer

A full-stack web app that helps teams understand, compare and reduce their LLM API spend.

> Production deployment needs project-owned Vercel, Render, Supabase, Gemini and Resend configuration.
> The repository contains deployment configuration, but no live deployment is implied.

## Assignment documentation

- [Architecture](./ARCHITECTURE.md)
- [Development log](./DEVLOG.md)
- [Build log](./BUILD_LOG.md)
- [Retrospective](./RETRO.md)
- [Automated tests](./TESTS.md)
- [Pricing sources](./PRICING_SOURCES.md)
- [Model tiers](./MODEL_TIERS.md)
- [AI prompts and schemas](./PROMPTS.md)
- [Go-to-market](./GTM.md)
- [Unit economics](./UNIT_ECONOMICS.md)
- [Customer conversations](./CUSTOMER_CONVERSATIONS.md)
- [Landing copy](./LANDING_COPY.md)
- [Metrics](./METRICS.md)
- [Deployment setup and verified status](./DEPLOYMENT.md)

## Tech stack

| Layer    | Technology                                            |
| -------- | ----------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, Recharts |
| Backend  | Node.js, Express 5, TypeScript, Zod (env validation)  |
| Data     | Supabase (Postgres)                                   |
| AI       | Google Gemini API (`@google/genai`)                   |
| Quality  | Vitest, Testing Library, Supertest, ESLint, Prettier  |

## Project structure

```
llm-cost-optimizer/
├── frontend/                 # React + Vite SPA
│   └── src/
│       ├── components/
│       │   ├── ui/           # Reusable primitives (Card, Badge, ...)
│       │   └── layout/       # App shell, navigation
│       ├── features/         # Feature modules (components + hooks per domain)
│       ├── hooks/            # Shared React hooks
│       ├── lib/              # Frontend environment and API client
│       ├── pages/            # Route-level components
│       ├── services/         # API calls to the backend
│       ├── types/            # Shared TypeScript types
│       ├── utils/            # Pure helpers (formatting, calculations)
│       └── test/             # Test setup
├── backend/                  # Express + TypeScript API
│   ├── src/
│   │   ├── config/           # Validated environment config
│   │   ├── controllers/      # Request/response handling
│   │   ├── routes/           # Route definitions
│   │   ├── middleware/       # Error handling, validation, auth
│   │   ├── services/         # Business logic (cost calc, Gemini, ...)
│   │   ├── lib/              # Supabase and Gemini client factories
│   │   ├── types/            # Shared types
│   │   ├── utils/            # Helpers (AppError, ...)
│   │   ├── app.ts            # Express app factory (testable)
│   │   └── server.ts         # HTTP entry point
│   └── tests/                # API tests
└── package.json              # Root scripts to run both apps
```

## Prerequisites

- Node.js 24.15+
- npm 10+
- A [Supabase](https://supabase.com) project for saving public reports
- A [Resend](https://resend.com) account and verified sending domain for saved report email
- A [Gemini API key](https://aistudio.google.com/apikey) (optional for local manual-entry use; required to enable AI extraction)

## Getting started

```bash
# 1. Install everything (root + frontend + backend)
npm run install:all

# 2. Create env files from the templates
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# then fill in your Supabase, Resend, and Gemini values

# 3. Start both apps
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:4000
- Health check: http://localhost:4000/api/health (also available via the frontend proxy at `/api/health`)

The home page shows a live "Backend API: Connected" badge when everything is wired up.

## Environment variables

**`backend/.env`**

| Variable                    | Description                                                  | Default                 |
| --------------------------- | ------------------------------------------------------------ | ----------------------- |
| `PORT`                      | API port                                                     | `4000`                  |
| `CORS_ORIGIN`               | Comma-separated exact browser origins (no wildcards)         | `http://localhost:5173` |
| `TRUST_PROXY_HOPS`          | Trusted reverse-proxy hop count (`0` locally, `1` on Render) | `0`                     |
| `SUPABASE_URL`              | Supabase project URL                                         | -                       |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (**server only**)                  | -                       |
| `RESEND_API_KEY`            | Resend API key (**server only**)                             | -                       |
| `RESEND_FROM_EMAIL`         | Verified sender, e.g. `Reports <reports@example.com>`        | -                       |
| `FRONTEND_URL`              | Public frontend base URL used in report emails               | `http://localhost:5173` |
| `API_PUBLIC_URL`            | Public API base URL used for report share previews           | `http://localhost:4000` |
| `LEAD_REQUESTS_PER_HOUR`    | Save requests per client IP per API process                  | `5`                     |
| `REPORT_CREATIONS_PER_HOUR` | Report creations per client IP per API process               | `20`                    |
| `GEMINI_API_KEY`            | Gemini API key (**server only**)                             | -                       |
| `GEMINI_MODEL`              | Gemini model name                                            | `gemini-3.5-flash-lite` |
| `AI_DAILY_SPEND_CAP_USD`    | Atomic UTC-day cap for AI extraction; maximum is `$5`        | `5`                     |
| `AI_INPUT_COST_PER_1K_USD`  | Active Gemini input price per 1,000 tokens                   | `0.0003`                |
| `AI_OUTPUT_COST_PER_1K_USD` | Active Gemini output price per 1,000 tokens                  | `0.0025`                |
| `AI_DESCRIPTION_MAX_LENGTH` | Maximum accepted description length                          | `4000`                  |
| `AI_REQUESTS_PER_MINUTE`    | AI extraction requests per IP per API process                | `10`                    |

**`frontend/.env`**

| Variable       | Description                                                 |
| -------------- | ----------------------------------------------------------- |
| `VITE_API_URL` | Backend base URL. Leave empty in dev to use the Vite proxy. |

> Never commit `.env` files. Secrets (service role key, Gemini key) must only live in the backend.

### Supabase setup

In the Supabase Dashboard, open **SQL Editor**, paste and run
[`supabase/migrations/20261220000000_lead_reports.sql`](./supabase/migrations/20261220000000_lead_reports.sql).
Then run [`supabase/migrations/20261220000001_public_share_reports.sql`](./supabase/migrations/20261220000001_public_share_reports.sql),
[`supabase/migrations/20261221000000_ai_daily_spend.sql`](./supabase/migrations/20261221000000_ai_daily_spend.sql),
and [`supabase/migrations/20261221000001_harden_report_rpc_search_path.sql`](./supabase/migrations/20261221000001_harden_report_rpc_search_path.sql).
This creates `leads` (private contact details) and `saved_reports` (report snapshots),
enables row-level security without public policies, adds service-role-only RPCs for
persisting public reports and attaching private lead details, and creates the atomic
UTC-day AI spend ledger and hardens the report RPC search paths. Reports can be shared
before an email address is provided. The API reads only the report payload and timestamp;
it never includes lead details in the report response.

Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `backend/.env`, and set the Resend
variables above. Set `API_PUBLIC_URL` to the externally reachable backend origin so social
media crawlers can load the generated Open Graph image and metadata. Set `FRONTEND_URL` to
the public frontend origin for the report page redirect. The service-role key and Resend
key must never be added to frontend `VITE_` variables. Saved report links are bearer links:
anyone with the unguessable URL can view its workload analysis, so share them accordingly.
Contact details are not part of the report URL or public response.

Every successful workload calculation is persisted with a unique, random report ID and
share URL. Report creation is limited to 20 requests per hour per IP, while lead capture
is limited to five per hour (in-memory per backend process); lead submissions validate
email and reject hidden honeypot submissions. For multi-instance production deployments,
enforce an additional shared rate limit at the gateway or with a shared store.

The AI spend guard reserves a conservative maximum per request (UTF-8 input bytes plus
the 1,024-token output limit) in Postgres before calling Gemini. Concurrent and
multi-instance reservations are serialized in SQL. It settles using provider usage
metadata; if the request times out, usage is missing, or settlement fails, the reservation
is retained for that UTC day so the guard fails closed. Keep the two price variables
aligned with Gemini's current model pricing, and also configure a provider-side budget
or quota as an independent backstop.

### Production deployment

1. Apply all four Supabase migrations above and copy the project URL and **service-role
   key** into the Render secret store. Never add either key to a `VITE_` variable.
2. Create the Render service from [`render.yaml`](./render.yaml). Configure the
   `sync: false` values in Render's dashboard: `CORS_ORIGIN` (exact HTTPS Vercel origin,
   comma-separated if needed), `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`,
   `GEMINI_API_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `FRONTEND_URL`, and
   `API_PUBLIC_URL`. The blueprint sets `NODE_ENV=production` and one trusted Render
   proxy hop. Production startup rejects missing secrets, non-HTTPS origins, wildcard
   CORS, or an unknown proxy-hop count.
3. Create a Vercel project with the frontend directory as its root. Set
   `VITE_API_URL` to the Render API origin, with no trailing slash. The Vercel config
   provides the SPA route fallback and baseline security headers.
4. Confirm Render's `/api/health`, CORS from the Vercel origin, report creation/read,
   Open Graph image, email delivery, and AI extraction. Check that the AI spend ledger
   row changes and that public report responses never include lead details.

The GitHub workflow in [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) runs
lint, type-checking, tests, and builds on pushes and pull requests targeting `main`.
Deployment and CI status must be verified in the provider dashboards after configuration;
the presence of these files alone does not mean that a live release has happened.
Current verified URLs and blockers are tracked in [DEPLOYMENT.md](./DEPLOYMENT.md).

## Scripts

Run from the repository root (each also works inside `frontend/` or `backend/`):

| Command             | What it does                             |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Start API and web app together           |
| `npm run build`     | Production build of both apps            |
| `npm run lint`      | ESLint on both apps                      |
| `npm run format`    | Prettier write on both apps              |
| `npm run typecheck` | TypeScript type check on both apps       |
| `npm test`          | Run Vitest on both apps                  |
| `npm run test:ci`   | Type-check both apps, then run all tests |

See [`TESTS.md`](./TESTS.md) for the automated test inventory and run instructions.

## API

### `GET /api/health`

```json
{
  "status": "ok",
  "service": "llm-cost-optimizer-api",
  "version": "1.0.0",
  "uptime": 42,
  "timestamp": "2026-12-18T10:00:00.000Z"
}
```

### `POST /api/reports`

Associates an existing `publicId` with required `email` and optional `companyName`,
`jobRole`, and `spendingBand` (`under-1k`, `1k-10k`, `10k-50k`, `50k-100k`, or
`over-100k`), then emails the share URL. Returns `reportUrl` and `emailSent`. If email
delivery fails, the response still includes the link and the frontend displays the issue.

### `POST /api/workloads/calculate`

Validates and calculates the submitted workloads, saves a public snapshot, and returns
the result with a unique `reportId` and `shareUrl`.

### `GET /api/reports/:publicId`

Returns the saved report payload, creation timestamp, and share URL only. Lead email,
company, role, and spending band are stored separately and are never selected for this
endpoint.

### Share previews

The frontend report page is `/reports/:publicId`. The share URL returned by the API is
`/api/reports/:publicId/share`; it serves server-rendered Open Graph and Twitter/X card
metadata, redirects browsers to the frontend report page, and references a dynamic PNG at
`/api/reports/:publicId/og-image.png`. The image displays the report's monthly savings.

## Conventions

- **Path alias:** the frontend uses `@/` for `src/`.
- **ESM:** both packages are ES modules; backend relative imports use the `.js` extension (required by NodeNext).
- **Layering (backend):** routes -> controllers -> services -> lib. Controllers stay thin; business logic lives in services.
- **Errors:** throw `AppError(message, status)`; the central error handler formats the JSON response.
- **Commits:** use [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `chore:`).
