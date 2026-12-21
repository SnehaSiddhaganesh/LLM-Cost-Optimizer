# Metrics

**Status:** No product analytics or live usage data has been supplied. This file defines measurable definitions for future collection.

## Activation funnel

| Metric                     | Definition                                                       | Guardrail                                             |
| -------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------- |
| Landing visits             | Unique sessions opening `/`                                      | Bot and health-check traffic excluded                 |
| Workload starts            | Sessions opening or first editing workload entry                 | De-dupe same session                                  |
| Valid workload completions | Sessions passing workload validation                             | Count per submission                                  |
| AI extraction calls        | Successful POST requests to `/api/workloads/extract`             | Separate missing-key and provider errors              |
| AI fallback rate           | Extraction calls falling back to manual entry / extraction calls | Report reason                                         |
| Report creations           | Successful POST `/api/workloads/calculate`                       | Count unique public report IDs                        |
| Lead saves                 | Successful POST `/api/reports`                                   | Count unique report/email pairs without logging email |
| Public report opens        | Anonymous GET of a public report                                 | Distinguish bot traffic if available                  |
| Copy-link clicks           | Browser copy action event                                        | De-duplicate within 60 seconds                        |

## Quality metrics

| Metric                        | Definition                                           | Initial target               |
| ----------------------------- | ---------------------------------------------------- | ---------------------------- |
| Calculation accuracy          | Re-price formula cases matching test expected values | 100% for pinned test vectors |
| Invalid input rejection       | Invalid payloads that receive 400                    | 100%                         |
| Zero monthly requests         | Requests with zero values rejected                   | 100%                         |
| Public PII exclusion          | Public report payloads containing lead fields        | 0                            |
| Independent report reads      | Unique UUID report opens without login               | `[PLACEHOLDER — TARGET]`     |
| AI structured-output validity | AI responses accepted by Zod / AI responses returned | `[PLACEHOLDER — TARGET]`     |
| Manual fallback success       | Valid workload submission after fallback             | `[PLACEHOLDER — TARGET]`     |

## Reliability metrics

| Metric                  | Definition                                                    | Target                                     |
| ----------------------- | ------------------------------------------------------------- | ------------------------------------------ |
| API uptime              | Successful health endpoint checks / checks                    | `[PLACEHOLDER — LIVE MONITORING REQUIRED]` |
| p50/p95 API latency     | Server response latency distributions                         | `[PLACEHOLDER]`                            |
| 5xx rate                | Server 5xx responses / all API responses                      | `[PLACEHOLDER]`                            |
| Database error rate     | Supabase operation failures / operations                      | `[PLACEHOLDER]`                            |
| Email delivery success  | Resend accepted/sent responses / lead saves                   | `[PLACEHOLDER]`                            |
| AI reservation failures | Reservations denied or unable to verify / extraction attempts | `[PLACEHOLDER]`                            |

## Commercial metrics

| Metric                | Definition                                             | Status                         |
| --------------------- | ------------------------------------------------------ | ------------------------------ |
| First 100 users       | 100 defined first-participant acquisition target       | `[PLACEHOLDER — ACTUAL COUNT]` |
| Paid conversion       | Paid accounts / qualified workspaces or users          | `[PLACEHOLDER]`                |
| Gross margin          | Revenue less provider and infrastructure variable cost | `[PLACEHOLDER]`                |
| CAC                   | Acquisition spend / new paid customers                 | `[PLACEHOLDER]`                |
| Payback period        | CAC / monthly contribution profit                      | `[PLACEHOLDER]`                |
| Net revenue retention | Retained plus expansion revenue                        | `[PLACEHOLDER]`                |

## Recorded verification evidence

Repository facts currently available:

- 41 backend tests and 20 frontend tests passed in the latest local `npm run test:ci` run.
- Backend and frontend lint passed.
- Backend and frontend production builds passed.
- GitHub Actions run `50583538731` concluded `success` for commit `b1045e2`.
- No live deployment URL was verified.
- No live funnel or customer metrics exist.

Do not convert these runtime-verification facts into customer or market-performance claims.
