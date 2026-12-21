# Automated tests

The project uses Vitest in both the backend and frontend packages. Tests mock Gemini,
Supabase, clipboard access, and browser network responses where an external service is
not needed.

## Run tests

From the repository root:

```sh
npm test
npm run test:ci
```

`npm run test:ci` type-checks both packages and then runs both Vitest suites. To run one
package or use watch mode:

```sh
npm test --prefix backend
npm test --prefix frontend
npm run test:watch --prefix backend
npm run test:watch --prefix frontend
```

## Test inventory

### Backend

#### `backend/tests/costCalculation.test.ts` — 14 tests

- Calculates the current monthly provider/model cost.
- Recommends a lower-cost model that meets the quality floor.
- Calculates prompt caching savings from eligible uncached input.
- Calculates batch pricing savings independently.
- Calculates annual savings as twelve times monthly savings.
- Calculates list cost and applies every supported lever once.
- Preserves a flagship model for frontier quality and disables routing.
- Recommends the smallest tier for cheapest quality.
- Uses task-specific quality floors for code and simple extraction.
- Treats cache percentage as a share of input tokens, not requests.
- Does not recommend a more expensive model to a frontier workload.
- Does not invent prices for hosted open-weight models.
- Returns unavailable instead of calculating for unsupported models.
- Applies model downgrade and optimization levers without double counting savings.

#### `backend/tests/workloadExtraction.service.test.ts` — 6 tests

- Accepts a valid structured response from the mocked Gemini API.
- Reserves spend before Gemini calls and settles reported usage.
- Rejects requests when the atomic daily spend ledger denies a reservation.
- Fails closed when the daily spend ledger is unavailable.
- Rejects invalid structured AI output with a manual-entry fallback message.
- Rejects malformed JSON from the AI provider.
- Returns a manual-entry error without calling Gemini when credentials are missing.

#### `backend/tests/workloadExtraction.test.ts` — 3 tests

- Rejects descriptions shorter than the limit.
- Validates and accepts an extracted workload structure.
- Requires a bounded description.

#### `backend/tests/aiRateLimit.test.ts` — 1 test

- Returns HTTP 429 after the configured per-IP AI request limit.

#### `backend/tests/reportRateLimit.test.ts` — 2 tests

- Limits lead capture requests per client IP.
- Limits report creation requests per client IP.

#### `backend/tests/reportEmail.test.ts` — 1 test

- Does not log provider error details when report email delivery fails.

#### `backend/tests/reports.test.ts` — 9 tests

- Rejects invalid email addresses before attempting to save a report.
- Rejects invalid workloads and zero requests before database writes.
- Creates a unique persisted public report for every analysis.
- Rejects email addresses used as public model identifiers.
- Surfaces database errors when persisting a generated report.
- Opens each generated report independently without login and excludes lead fields.
- Returns social metadata and a savings image for a share URL.
- Renders a valid 1200 by 630 PNG image.
- Rejects malformed public report identifiers.

#### `backend/tests/health.test.ts` — 4 tests

- Returns service status from the health endpoint.
- Returns a JSON 404 for unknown routes.
- Rejects malformed JSON request bodies with HTTP 400.
- Returns a request identifier for API responses.

#### `backend/tests/env.test.ts` — 4 tests

- Rejects daily AI caps above the absolute five-dollar ceiling.
- Rejects wildcard and path-based CORS origins.
- Accepts comma-separated exact browser origins.
- Requires configured HTTPS services and trusted proxy hops in production.

### Frontend

#### `frontend/src/lib/env.test.ts` — 4 tests

- Allows the Vite proxy outside production.
- Requires a valid HTTPS backend origin in production.
- Rejects path-based and trailing-slash API URLs.
- Accepts a valid public HTTPS API origin.

#### `frontend/src/features/workloads/validation.test.ts` — 5 tests

- Accepts a complete workload and parses numbers.
- Flags empty required fields.
- Rejects decimals, negatives, and out-of-range values.
- Rejects zero monthly requests.
- Rejects a model from a different provider.

#### `frontend/src/features/workloads/WorkloadForm.test.tsx` — 1 test

- Falls back to the manual workload form when AI output is invalid.

#### `frontend/src/features/workloads/storage.test.ts` — 5 tests

- Restores saved workload data.
- Falls back to one empty row on corrupt data.
- Repairs unknown providers and mismatched models.
- Repairs duplicate IDs so workload rows have stable React keys.
- Preserves unconfirmed AI origin even when no fields were inferred.

#### `frontend/src/features/results/ResultsDashboard.test.tsx` — 4 tests

- Shows headline totals, the Meterline opportunity, and model comparison.
- Offers local price watching without claiming email alerts.
- Saves the report with lead fields and displays its link after success.
- Copies the public link and displays usage volumes in the report.

#### `frontend/src/pages/SavedReportPage.test.tsx` — 1 test

- Opens a saved public report directly without an authenticated session.

#### `frontend/src/components/ui/Card.test.tsx` — 1 test

- Renders card children.

#### `frontend/src/utils/format.test.ts` — 3 tests

- Formats regular currency with two decimals.
- Uses extra precision for tiny LLM costs.
- Formats numbers with separators.

**Current total: 68 tests** (44 backend, 24 frontend).

## Latest verification — 2026-12-21

- Command: `npm run test:ci`
- Result: type-check passed; 44 backend tests and 24 frontend tests passed.
- Command: `npm run lint`
- Result: backend and frontend lint passed.
- Command: `npm run build`
- Result: backend and frontend production builds passed.
- GitHub Actions: run `50744838261` concluded `success` for published commit `1b8d37b` on 2026-12-21.

The local checks above ran on Node `22.16.0`; package manifests require Node `>=24.15.0 <25`. They confirm the commands passed on this machine, but do not replace verification on the declared runtime. The recorded Actions success is for the previously published `1b8d37b` commit, not the current worktree.

These are repository/runtime verification facts. They are not a claim about a live deployed environment.
