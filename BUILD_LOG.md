# Build Log

This log documents repository-visible work only. Commit details are the source of truth. No completed build or personal work claim is included unless it is supported by the repository or a recorded verification command.

## Entry 1 — 2026-12-18 (scaffold and landing page)

- **Goal:** Establish the frontend/backend TypeScript projects and initial landing experience.
- **Implemented:** Vite/React/Tailwind frontend, Express/TypeScript backend, health endpoint and root tooling.
- **Evidence:** Commits `b44f4af` and `55e8fd8`.
- **Result:** Repository scaffolding and marketing shell existed.
- **Decision:** Use two package workspaces plus root scripts for consistent local and CI commands.
- **Trade-off:** Slightly more setup complexity, but direct package boundaries and single root commands.
- **Next:** Add workload input.

## Entry 2 — 2026-12-18 (workload feature)

- **Goal:** Add workload entry and validation.
- **Implemented:** Workload forms, validation, local-storage persistence and frontend tests.
- **Evidence:** Commit `48d0efe`.
- **Result:** Manual entry and client-side validation existed.
- **Decision:** Repair stored workload data defensively instead of discarding the whole application state.
- **Trade-off:** Storage migration logic adds code but improves local resilience.
- **Next:** Add cost and sharing features.

## Entry 3 — 2026-12-19

- **Goal:** Expand the product feature set.
- **Implemented:** Cost engine changes and application feature work recorded in commit `0cbfe7a`.
- **Evidence:** Commit `0cbfe7a`.
- **Result:** Repository functionality expanded.
- **Decision:** Keep calculations in the backend and preserve a snapshot for public report reads.
- **Trade-off:** The snapshot is immutable from the public API but requires migrations and service-role RPCs.
- **Next:** Verify and document the feature behavior.

## Entry 4 — 2026-12-20 (feature completion and QA)

- **Goal:** Complete lead/report behavior and expanded automated coverage.
- **Implemented:** Supabase persistence, public reports, Open Graph/Twitter previews, lead capture and test suites.
- **Evidence:** Commit `5f2fbdf`.
- **Result:** Public-report and test implementations were committed.
- **Decision:** Separate lead PII from public report snapshots and reject model strings containing `@`.
- **Trade-off:** Additional database RPC/migration work, with stronger public privacy boundaries.
- **Next:** Production hardening and CI.

## Entry 5 — 2026-12-20 (production hardening)

- **Goal:** Prepare production configuration and CI.
- **Implemented:** Atomic AI spend ledger, $5 cap guard, CORS/env validation, rate-limit headers, logging changes, Vercel/Render config and CI workflow.
- **Evidence:** Commit `b1045e2`; GitHub Actions run `50583538731`.
- **Verified locally:** 41 backend and 20 frontend tests passed; lint and both builds passed.
- **Verified on GitHub:** The Actions workflow concluded `success` for commit `b1045e2`.
- **Not claimed:** No live Vercel, Render or Supabase deployment was verified.
- **Next:** Obtain actual deployment endpoints and run live checks.

## Entry 6 — 2026-12-21 (assignment documentation)

- **Goal:** Create repository-root evidence and operating documentation.
- **Implemented:** Architecture, test, pricing, tier, prompt, GTM, economics, interview, landing, metrics and retrospective documents.
- **Evidence:** Current documentation changes and repository inspection.
- **Verified:** Documentation-only work is separated from runtime claims.
- **Decision:** Leave explicit placeholders for live URLs, deployment evidence, customer interviews and real customer metrics.
- **Trade-off:** The assignment evidence is complete where repository evidence exists but not falsely complete in areas that require external work.
- **Next:** Replace placeholders only with supplied real evidence.
