# Go-to-market

## Positioning

**Primary promise:** Help teams find where LLM spend is oversized and produce a ranked, shareable savings report.

**Primary audience:** Engineering leads, platform engineers and AI product owners who already pay for LLM API usage and can change model or prompt configuration.

**Problem:** Cost dashboards show spend, but do not consistently translate usage volumes and provider prices into an actionable model/prompt/batching plan.

**Product:** An independent analysis experience with manual entry or optional Gemini extraction, deterministic cost calculations and public shareable reports.

**Differentiator:** Report snapshots, no-account public sharing, explicit privacy boundaries and optimization levers broken down by dollar value.

## Value proposition

> Paste usage numbers or describe a workload, see current and estimated optimized monthly spend, and share a report that explains the biggest levers.

This is a savings estimate, not a guarantee. The repository does not yet provide live quality benchmarks or verified customer savings.

## First-100-users strategy

### Target segment

Start with 100 high-intent users in this order:

1. Individual engineering managers, 40 users.
2. AI/platform engineers, 35 users.
3. Startup technical founders, 15 users.
4. Independent consultants or agencies, 10 users.

### 30-day execution plan

| Days  | Target | Action                                                                  | Channel                                   | Success signal               |
| ----- | -----: | ----------------------------------------------------------------------- | ----------------------------------------- | ---------------------------- |
| 1-5   |     10 | Recruit 10 directly qualified users from existing professional networks | Direct outreach and 15-minute interviews  | 6 complete workload analyses |
| 6-10  |     20 | Publish one technical guide and one cost-calculation example            | Engineering newsletters, LinkedIn, GitHub | 20 report saves              |
| 11-15 |     30 | Share the live report in three small communities                        | AI/DevOps Slack or Discord communities    | 10 public reports shared     |
| 16-20 |     25 | Add an expert review offer to matched high-spend reports                | Direct email and calendar booking         | 5 calls booked               |
| 21-25 |     10 | Launch referral prompt to people who save a report                      | In-product share/copy-link                | 10 referred users            |
| 26-30 |      5 | Re-engage users who reached results but did not save                    | Direct email                              | 5 saved reports              |

**Cumulative target:** 100 accounts or unique product visitors. `[PLACEHOLDER — REPLACE UNIQUE VISITOR WITH APPROVED ACQUISITION KPI]`

### Channel tactics

- Direct LinkedIn/DX outreach: 50 personalized messages with an exact workload problem.
- Engineering communities: 10 posts over 30 days, no spam or unapproved bulk outreach.
- Technical content: cost model comparison, prompt caching, batch routing and report example.
- Partner channel: 3 AI consultancies offering a report as a qualification tool.
- Product-loop: public share URL creates a visible link and copy action.

### Conversion funnel

```text
Landing visit
  -> workload entry
  -> AI or manual result
  -> report save
  -> lead qualification
  -> interview or consulting follow-up
  -> repeat analysis
```

## Outbound message template

```text
Subject: LLM spend estimate for <use case>

I am testing a report tool that estimates model-downsize, caching and batching savings from workload inputs. Would you be open to testing it with an example workload and reviewing whether the recommendation is useful for your team?

No API keys or provider account access are needed.
```

This is a reusable outreach draft, not evidence of prior responses or conversion.

## Metrics for the first 100

- Landing-to-workload-start rate
- Workload-completion rate
- AI extraction success/fallback rate
- Report creation rate
- Lead save rate
- Public report open and copy-link rate
- Interview conversion
- Reported false-positive or quality concerns

No baseline values are available yet. See [METRICS.md](./METRICS.md).

## Risks and mitigations

| Risk                                         | Mitigation                                                        |
| -------------------------------------------- | ----------------------------------------------------------------- |
| Stale provider prices reduce trust           | Date catalog and recheck official pages                           |
| Savings recommendations appear too confident | Label estimates and require quality benchmarks                    |
| Public reports expose PII                    | Keep lead fields outside public snapshots and test response shape |
| Small user pool biases interviews            | Recruit across at least three role types                          |
| Live deployment absent                       | Do not publish acquisition claims before the URL is verified      |
