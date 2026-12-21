# Architecture

## Purpose

LLM Cost Optimizer accepts workload measurements, validates them, calculates supported model and optimization savings, stores shareable report snapshots, optionally attaches lead information, and renders public social previews.

## System context

```mermaid
flowchart LR
  U[User browser] -->|HTTPS| V[Vercel React SPA]
  U -->|Share/report link| R
  V -->|JSON /api/*| API[Render Express API]
  API -->|Service-role RPC and queries| SB[(Supabase PostgreSQL)]
  API -->|Structured extraction| GEM[Google Gemini API]
  API -->|Transactional report email| RES[Resend]
  CR[Crawler / social platform] -->|OG metadata/image| R
  R[Public report route on Express]

  subgraph Public
    V
  end

  subgraph Server
    API
    R
  end

  subgraph Managed data and providers
    SB
    GEM
    RES
  end
```

## Component responsibilities

| Component           | Responsibility                                                                                                  |
| ------------------- | --------------------------------------------------------------------------------------------------------------- |
| React/Vite frontend | Marketing, workload entry, AI/manual fallback, results, lead capture, public report and copy-link UI            |
| Express API         | Input validation, CORS, rate limiting, cost calculations, report persistence, public metadata and PNG rendering |
| Supabase PostgreSQL | Private leads, public report snapshots, RLS enforcement and atomic daily AI spend reservations                  |
| Gemini              | Optional natural-language workload extraction                                                                   |
| Resend              | Transactional saved-report email                                                                                |
| GitHub Actions      | Lint, type-check, Vitest suites and build verification                                                          |

## Request flows

### Cost analysis

1. Frontend validates workload fields.
2. `POST /api/workloads/calculate` validates the batch.
3. The backend finds supported catalog prices and applies optimization levers in a deterministic order.
4. `create_public_report` generates a UUID, canonicalizes workload IDs and stores the snapshot through Supabase.
5. The API returns results and a public share URL.

### AI extraction

1. Frontend calls `POST /api/workloads/extract`.
2. Backend validates description length and per-IP rate limits.
3. Backend reserves conservative estimated spend in Supabase; failure closes the request.
4. Gemini receives JSON-only instructions and `maxOutputTokens: 1024`.
5. Provider usage metadata is settled against the reservation.
6. Response JSON is validated by Zod; invalid or unavailable AI results are converted to manual-entry fallback.

### Lead capture

1. Frontend submits UUID, required email and optional company, role and spending band.
2. Backend validates a honeypot/anti-abuse field and payload schema.
3. Lead data is attached to an existing report in a service-role-only database RPC.
4. Resend receives the share URL. Email failure is surfaced separately from successful report persistence.

### Public report

1. `GET /api/reports/:publicId` requires a UUID and reads only `saved_reports.report` and `created_at`.
2. The public route has no login requirement.
3. `/share` provides Open Graph/Twitter metadata and redirects browsers to the frontend page.
4. `/og-image.png` renders the aggregate monthly savings as a 1200x630 PNG.

## Data model

Two prior migrations create `saved_reports` and `leads`; a later migration adds `ai_daily_spend`.

| Table            | Sensitive?                                   | Public policy                               |
| ---------------- | -------------------------------------------- | ------------------------------------------- |
| `saved_reports`  | Workload/report snapshot                     | RLS enabled; public response excludes leads |
| `leads`          | Email and optional company/job/spending data | RLS enabled; no public policy               |
| `ai_daily_spend` | Spending/usage control                       | RLS enabled; no public access               |

Service-role RPCs perform report creation, lead attachment and AI budget operations. Public report reads return report payload and timestamp only.

## Security decisions

- Supabase service-role credentials remain server-only.
- Resend and Gemini credentials remain server-only.
- Exact production CORS origins are required; wildcards are rejected.
- Production startup requires HTTPS public frontend/API origins and explicit proxy hop configuration.
- Request bodies are limited to 1 MB.
- Public model IDs reject `@` to reduce accidental email leakage.
- Public report IDs are UUIDs and public snapshot IDs are canonicalized.
- Secrets are not included in application logs or public API responses.

## Rate limiting and spend controls

- AI extraction, lead capture and report creation use bounded process-local fixed-window limiters.
- These limiters improve per-process abuse protection but are not shared across multiple instances.
- Production gateways should add shared edge rate limiting; the repository configuration identifies this as a remaining deployment concern.
- AI spend uses PostgreSQL atomically. The absolute configured cap is `$5` per UTC day.
- Reservation is fail closed if Supabase cannot verify budget availability.

## Trade-offs

| Decision                           | Benefit                           | Trade-off                                                      |
| ---------------------------------- | --------------------------------- | -------------------------------------------------------------- |
| Deterministic catalog calculations | Reproducible and testable         | Catalog can become stale                                       |
| Gemini optional extraction         | Manual entry remains available    | AI categorization is probabilistic                             |
| Server-rendered OG route           | Social crawlers receive metadata  | Frontend and API origins must be configured consistently       |
| Process-local limiters             | Simple and dependency-free        | Not distributed across instances                               |
| Bearer UUID share URLs             | Independent public report access  | Anyone with URL can view report                                |
| Supabase service-role RPCs         | Centralized server-side mutations | Database migration and secret setup are operationally required |

## Deployment shape

The frontend is configured for Vercel, the API for Render and data for Supabase. Deployment settings are in `frontend/vercel.json`, `render.yaml` and `.github/workflows/ci.yml`. No live deployment URL was available during authoring.

`GET /api/health` is a process liveness check; it does not prove that Supabase, Gemini, or Resend is reachable. These dependencies require separate authenticated integration checks after deployment. Deployment URLs and the current verification state are recorded in [DEPLOYMENT.md](./DEPLOYMENT.md).
