# Model quality tiers

## Purpose

The app assigns a provider-model row to `small`, `mid` or `flagship` for deterministic cost recommendations. This is an application heuristic, not a provider-issued quality guarantee or benchmark.

**Source check date:** 2026-12-21

## Provider sources

| Provider  | Official model/source page                                                                  |
| --------- | ------------------------------------------------------------------------------------------- |
| OpenAI    | [Model guide](https://developers.openai.com/api/docs/models), checked 2026-12-21            |
| Anthropic | [Models overview](https://platform.claude.com/docs/en/models/overview), checked 2026-12-21  |
| Google    | [Gemini models](https://ai.google.dev/gemini-api/docs/models), checked 2026-12-21           |
| Mistral   | [Model catalog](https://docs.mistral.ai/models), checked 2026-12-21                         |
| DeepSeek  | [Models and pricing](https://api-docs.deepseek.com/quick_start/pricing), checked 2026-12-21 |

## Application catalog tiers

| Tier       | Catalog examples                                                                              | App interpretation                    |
| ---------- | --------------------------------------------------------------------------------------------- | ------------------------------------- |
| `small`    | GPT-6 Luna, Claude Haiku 4.5, Gemini 3.5 Flash-Lite, Mistral 5 Nano, DeepSeek Flash, Llama 8B | Efficient/high-volume candidate       |
| `mid`      | GPT-6.2 Sol, Claude Sonnet 5.5, Gemini 3.8 Flash, Mistral 5 Flash, Llama 70B                  | Balanced everyday workload candidate  |
| `flagship` | GPT-6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon, Mistral Large 4, DeepSeek V4 Pro, Llama 405B | Stronger/reasoning-oriented candidate |

The Llama tier labels correspond to generic UI names only (`llama-8b`, `llama-70b`, `llama-405b`); they do not identify a specific release, hosted provider, measured quality, or price. The calculator reports their cost as unavailable.

## Quality-floor rules

The cost engine implements these rules in `backend/src/services/costCalculation.service.ts`:

| Workload                   | Quality floor |
| -------------------------- | ------------- |
| Any `frontier` workload    | `flagship`    |
| `code`, `rag` or `agentic` | `mid`         |
| `chat` with `good-enough`  | `mid`         |
| `cheapest` quality         | `small`       |
| Other simple workloads     | `small`       |

A lower-cost same-provider model is recommended only if it is at or above the applicable tier floor and cheaper by list cost.

## Routing and fallback

- The engine may route 20% of eligible interactive, non-batched traffic to the provider's smallest model.
- Routing is disabled for frontier, code and agentic workloads and for already-small models.
- If no catalog match exists, the result is unavailable instead of inventing a price.
- Hosted open-weight models do not receive a provider-specific official price and do not receive an optimization recommendation.

## Required evidence still absent

No actual benchmark suite, task-specific quality evaluation or customer tolerance data is represented in this repository.

`[PLACEHOLDER — SUPPLY YOUR TASK-SPECIFIC EVALUATION DATA]`

Before relying on automatic model downgrades in production, supply:

- Representative prompts for each workload type
- Quality judges or acceptance criteria
- Latency and cost measurements
- Human review results
- Per-task pass/fail thresholds
