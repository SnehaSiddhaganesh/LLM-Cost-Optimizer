# LLM pricing sources

Pricing configuration version: **2026-12-18**

The engine reads these prices only from `backend/src/pricing/pricingConfig.ts`. Prices are USD per million tokens. Product prices can change; rerun verification and update the version whenever this file or the catalog changes.

| Provider | Official source | Notes |
|---|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing | Input, output, cached input and batch-equivalent prices are taken from the published text-token table. |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing | Batch processing and cache hits are modeled using the official provider discounts: 50% batch and 10% cache-hit input price where applicable. |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing | Batch API is modeled at 50% of standard input and output prices. Context-cache reads are modeled at the published 10% cache input price. |
| Mistral | https://docs.mistral.ai/inference/pricing | Batch pricing is included where documented. Prompt caching is unavailable in the centralized catalog and is reported as unsupported. |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing | Cache-hit input pricing is included. Batch inference was not treated as a guaranteed discount and is marked unavailable. |

## Hosted open-weight models

There is no single official provider price for hosted open-weight models. The engine does not invent a price or recommend a hosted open-weight model. If `open-weight` is selected, the result includes a warning and leaves provider-dependent costs unavailable.

## Calculation conventions

- Cache and batch percentages are mutually exclusive shares to avoid double counting.
- Optimization order: model downgrade, prompt caching, batch pricing, intelligent routing, Meterline 20% capacity discount.
- Meterline is applied only to remaining list-price traffic after other mutually exclusive levers.
- Batch pricing and prompt caching are omitted if the selected model's catalog row does not support them.
