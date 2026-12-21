# LLM pricing sources

**Official-source check date:** 2026-12-21

> These provider pages are checked links, not a guarantee of future prices. The app's model catalog is a dated snapshot and must be reviewed before product or sales use.

Pricing configuration version: **2026-12-21**

Prices are USD per million tokens and are stored in `backend/src/pricing/pricingConfig.ts`. This dated snapshot is not fetched dynamically. Recheck the official sources and update the version before changing any listed price.

The catalog contains five hosted API providers: OpenAI, Anthropic, Google, Mistral, and DeepSeek. The three `open-weight` Llama choices in the frontend are generic model-size labels, not a sixth hosted provider or a single inference service. Their price is unavailable because hosting prices depend on the serving provider; the calculator intentionally does not invent a price or recommendation for them.

| Provider      | Official source                                                                                                                                                                            | Pricing assumptions                                                                                                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OpenAI        | [Official pricing](https://developers.openai.com/api/docs/pricing) checked 2026-12-21; [model guide](https://developers.openai.com/api/docs/models) checked 2026-12-21                     | Standard text rates, cached-input rates and model descriptions for the GPT-6.3 Astra, GPT-6.2 Sol, and GPT-6 Luna catalog rows.                                                                                |
| Anthropic     | [Official pricing](https://platform.claude.com/docs/en/about-claude/pricing) checked 2026-12-21; [models overview](https://platform.claude.com/docs/en/models/overview) checked 2026-12-21 | Standard rates and prompt-cache hit rates; Batch API prices apply a documented 50% discount in app assumptions. Cache creation/writes are not collected.                                                       |
| Google Gemini | [Official pricing](https://ai.google.dev/gemini-api/docs/pricing) checked 2026-12-21; [model guide](https://ai.google.dev/gemini-api/docs/models) checked 2026-12-21                       | Standard, cache and batch assumptions. Gemini context-cache storage charges are excluded because retention duration is not collected.                                                                          |
| Mistral       | [Official pricing](https://docs.mistral.ai/inference/pricing) checked 2026-12-21; [batch processing](https://docs.mistral.ai/inference/batch-processing) checked 2026-12-21                | Standard and cached-input rates are from the pricing table. Batch rates apply the app's 50% assumption.                                                                                                        |
| DeepSeek      | [Official pricing](https://api-docs.deepseek.com/quick_start/pricing) checked 2026-12-21                                                                                                   | Peak input, cache-hit input and output prices are used as a conservative deterministic baseline; off-peak prices are lower and request time is not collected. Batch discounts are unavailable in this catalog. |

## Catalog snapshot

Every model row below is also linked to its provider source through `sourceUrl` in the pricing configuration. Prices are USD per million tokens. A dash means the source does not support that pricing feature for the listed model.

| Model ID                | Input | Output | Cached input | Batch input / output | Price source                                                          |
| ----------------------- | ----: | -----: | -----------: | -------------------: | --------------------------------------------------------------------- |
| `gpt-6.3-astra`         |  8.00 |  40.00 |         0.40 |         4.00 / 20.00 | [OpenAI](https://developers.openai.com/api/docs/pricing)              |
| `gpt-6.2-sol`           |  2.00 |  10.00 |         0.10 |          1.00 / 5.00 | [OpenAI](https://developers.openai.com/api/docs/pricing)              |
| `gpt-6-luna`            |  0.10 |   0.50 |         0.01 |          0.05 / 0.25 | [OpenAI](https://developers.openai.com/api/docs/pricing)              |
| `claude-opus-5-5`       |  4.00 |  20.00 |         0.20 |         2.00 / 10.00 | [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |
| `claude-sonnet-5-5`     |  2.00 |  10.00 |         0.10 |          1.00 / 5.00 | [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |
| `claude-haiku-4-5`      |  1.00 |   5.00 |         0.10 |          0.50 / 2.50 | [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |
| `gemini-4-carbon`       |  4.00 |  20.00 |         0.20 |         2.00 / 10.00 | [Google](https://ai.google.dev/gemini-api/docs/pricing)               |
| `gemini-3.8-flash`      |  0.75 |   3.75 |        0.075 |        0.375 / 1.875 | [Google](https://ai.google.dev/gemini-api/docs/pricing)               |
| `gemini-3.5-flash-lite` |  0.30 |   2.50 |         0.03 |          0.15 / 1.25 | [Google](https://ai.google.dev/gemini-api/docs/pricing)               |
| `mistral-large-4`       |  0.70 |   2.10 |         0.07 |          0.35 / 1.05 | [Mistral](https://docs.mistral.ai/inference/pricing)                  |
| `mistral-5-flash`       |  0.21 |   0.60 |        0.025 |         0.105 / 0.30 | [Mistral](https://docs.mistral.ai/inference/pricing)                  |
| `mistral-5-nano`        | 0.105 |   0.30 |       0.0125 |        0.0525 / 0.15 | [Mistral](https://docs.mistral.ai/inference/pricing)                  |
| `deepseek-flash`        |  0.30 |   1.20 |        0.006 |                    — | [DeepSeek](https://api-docs.deepseek.com/quick_start/pricing)         |
| `deepseek-v4-pro`       |  1.32 |   3.96 |        0.044 |                    — | [DeepSeek](https://api-docs.deepseek.com/quick_start/pricing)         |

All listed input/output and supported cached/batch assumptions were checked against the linked official pricing pages on 2026-12-21. DeepSeek uses peak rates because request-time distribution is not an input; batch pricing is not published for these entries. Tier labels are application heuristics, not provider classifications or benchmark results.

Google's official page lists a scheduled price increase for Gemini 3.8 Flash beginning 2027-01-01. The catalog's current $0.75/$3.75 standard input/output rates are effective through 2026-12-31; update the catalog and pricing version before using it after that date.

The extraction model default is `gemini-3.5-flash-lite`. Google lists `gemini-2.5-flash` as deprecated with a 2026-12-01 shutdown/routing date and recommends this replacement; see the [official deprecation schedule](https://ai.google.dev/gemini-api/docs/deprecations#gemini-2.5-flash-models). The extraction reservation rates remain `$0.0003` input and `$0.0025` output per 1,000 tokens, corresponding to the current standard Gemini 3.5 Flash-Lite prices.

## Hosted open-weight models

There is no single official provider price for hosted open-weight models. The engine does not invent a price or recommend a hosted open-weight model. If `open-weight` is selected, it returns unavailable costs and a warning.

## Calculation conventions

- `cachePct` is applied to input tokens on interactive (non-batch) requests. `batchPct` is a request share. Caching is not assumed to be available on batch traffic, so these savings do not overlap.
- Optimization order: model downgrade, prompt caching, batch pricing, intelligent routing, then the Meterline 20% commitment discount.
- Intelligent routing uses an 80/20 split for eligible interactive requests. The repeated prefix stays on the recommended model; only uncached input tokens and outputs are costed on the routed share.
- Meterline applies once to all provider spend remaining after the preceding levers.
- Unsupported caching and batch features produce zero savings and a warning.
- Task-tier heuristic: frontier requires flagship; code, RAG, and agentic workloads have a mid-tier floor; good-enough chat uses mid-tier; simpler workloads may use small. Recommendations are only from supported same-provider catalog entries and must be cheaper than the current model.
- DeepSeek prices use peak rates; off-peak prices are not forecast because request time distribution is not an input.
