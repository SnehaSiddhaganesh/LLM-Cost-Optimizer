# Retrospective

## What worked

- Keeping the frontend and backend as separate workspaces made lint, type-check and test commands independently diagnosable.
- Zod schemas and thin controllers produced consistent 400-class input failures.
- Mocking Gemini, Supabase and browser APIs kept tests focused and reduced external dependencies.
- Persisting public report snapshots with UUIDs enabled independent public report reads.
- Separating lead PII from public report payloads reduced accidental public exposure.
- Adding a database-backed AI ledger removed the unsafe process-local-only $5 enforcement problem.

## What did not work or was risky

- The initial AI spend counter was process-local, reset in memory and not atomic.
- Process-local rate limiters cannot coordinate across multiple backend instances.
- A repository-wide secret scan is not proof that provider credentials are not later introduced.
- Several provider/model names and prices in the catalog may require version-by-version verification.
- Live deployment was not completed before the repository was prepared.
- No actual customer interviews or usage metrics were available for this repository.

## Technical decisions

1. **PostgreSQL RPC for AI budget control:** prevents concurrent process reservations from bypassing the cap.
2. **Fail closed on budget uncertainty:** availability is safer than risking an uncapped AI call.
3. **Manual entry fallback:** AI extraction is optional and never required for cost calculations.
4. **Bearer UUID public reports:** avoids authentication without storing PII in the public payload.
5. **Server-side report metadata:** social crawlers receive OG/Twitter metadata and an OG image route.
6. **Supabase service-role RPCs:** sensitive mutations stay outside public browser access.

## Trade-offs accepted

- Public report URLs are easy to share but are security-by-obscurity bearer URLs.
- The deterministic catalog is fast and testable but can be stale.
- The 20% Meterline discount is an app assumption rather than a verified vendor contract.
- The routing and quality-tier mappings are heuristics requiring product evaluation.
- Per-process limiters reduce abuse locally but need an edge/shared implementation for horizontal scaling.
- AI spend settlement can retain a reservation if usage metadata or settlement fails, prioritizing the cap over perfect spend accounting.

## Risks and next actions

| Risk                           | Evidence                                            | Mitigation                                     |
| ------------------------------ | --------------------------------------------------- | ---------------------------------------------- |
| Deployment credentials missing | No Vercel/Render/Supabase project was linked        | Configure dashboards and verify live endpoints |
| Pricing drift                  | Catalog version is dated                            | Recheck official pages before changes          |
| Model quality drift            | Tier mapping is heuristic                           | Add benchmark/eval data                        |
| Distributed abuse              | Limiters are process-local                          | Configure gateway/Redis/shared-store limiters  |
| Reservation accounting         | Missing usage metadata retains conservative reserve | Improve provider usage and reconciliation      |
| No interviews                  | Customer-conversation file contains placeholders    | Conduct and document actual interviews         |

## What we would do next

- Deploy and verify live API, frontend and public report routes.
- Add benchmark evidence for model-tier recommendations.
- Add Redis or provider/gateway distributed rate limiting.
- Add automated end-to-end tests against a controlled live environment.
- Add real customer conversation notes and conversion telemetry.
