export const PRICING_VERSION = '2026-12-18'

export type PricingTier = 'flagship' | 'mid' | 'small'

export interface ModelPricing {
  id: string
  provider: 'openai' | 'anthropic' | 'google' | 'mistral' | 'deepseek'
  label: string
  tier: PricingTier
  inputPerMillion: number
  outputPerMillion: number
  cacheInputPerMillion: number | null
  batchInputPerMillion: number | null
  batchOutputPerMillion: number | null
  sourceUrl: string
}

export const MODEL_PRICING: readonly ModelPricing[] = [
  {
    id: 'gpt-5', provider: 'openai', label: 'GPT-5', tier: 'flagship',
    inputPerMillion: 1.25, outputPerMillion: 10, cacheInputPerMillion: 0.125,
    batchInputPerMillion: 0.625, batchOutputPerMillion: 5,
    sourceUrl: 'https://developers.openai.com/api/docs/pricing',
  },
  {
    id: 'gpt-5-mini', provider: 'openai', label: 'GPT-5 mini', tier: 'mid',
    inputPerMillion: 0.25, outputPerMillion: 2, cacheInputPerMillion: 0.025,
    batchInputPerMillion: 0.125, batchOutputPerMillion: 1,
    sourceUrl: 'https://developers.openai.com/api/docs/pricing',
  },
  {
    id: 'gpt-5-nano', provider: 'openai', label: 'GPT-5 nano', tier: 'small',
    inputPerMillion: 0.05, outputPerMillion: 0.4, cacheInputPerMillion: 0.005,
    batchInputPerMillion: 0.025, batchOutputPerMillion: 0.2,
    sourceUrl: 'https://developers.openai.com/api/docs/pricing',
  },
  {
    id: 'claude-opus-4-1', provider: 'anthropic', label: 'Claude Opus 4.1', tier: 'flagship',
    inputPerMillion: 15, outputPerMillion: 75, cacheInputPerMillion: 1.5,
    batchInputPerMillion: 7.5, batchOutputPerMillion: 37.5,
    sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
  },
  {
    id: 'claude-sonnet-4-5', provider: 'anthropic', label: 'Claude Sonnet 4.5', tier: 'mid',
    inputPerMillion: 3, outputPerMillion: 15, cacheInputPerMillion: 0.3,
    batchInputPerMillion: 1.5, batchOutputPerMillion: 7.5,
    sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
  },
  {
    id: 'claude-haiku-4-5', provider: 'anthropic', label: 'Claude Haiku 4.5', tier: 'small',
    inputPerMillion: 1, outputPerMillion: 5, cacheInputPerMillion: 0.1,
    batchInputPerMillion: 0.5, batchOutputPerMillion: 2.5,
    sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
  },
  {
    id: 'gemini-2.5-pro', provider: 'google', label: 'Gemini 2.5 Pro', tier: 'flagship',
    inputPerMillion: 1.25, outputPerMillion: 10, cacheInputPerMillion: 0.125,
    batchInputPerMillion: 0.625, batchOutputPerMillion: 5,
    sourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
  },
  {
    id: 'gemini-2.5-flash', provider: 'google', label: 'Gemini 2.5 Flash', tier: 'mid',
    inputPerMillion: 0.3, outputPerMillion: 2.5, cacheInputPerMillion: 0.03,
    batchInputPerMillion: 0.15, batchOutputPerMillion: 1.25,
    sourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
  },
  {
    id: 'gemini-2.5-flash-lite', provider: 'google', label: 'Gemini 2.5 Flash-Lite', tier: 'small',
    inputPerMillion: 0.1, outputPerMillion: 0.4, cacheInputPerMillion: 0.01,
    batchInputPerMillion: 0.05, batchOutputPerMillion: 0.2,
    sourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
  },
  {
    id: 'mistral-large-latest', provider: 'mistral', label: 'Mistral Large', tier: 'flagship',
    inputPerMillion: 2, outputPerMillion: 6, cacheInputPerMillion: null,
    batchInputPerMillion: 1, batchOutputPerMillion: 3,
    sourceUrl: 'https://docs.mistral.ai/inference/pricing',
  },
  {
    id: 'mistral-medium-latest', provider: 'mistral', label: 'Mistral Medium', tier: 'mid',
    inputPerMillion: 0.5, outputPerMillion: 1.5, cacheInputPerMillion: null,
    batchInputPerMillion: 0.25, batchOutputPerMillion: 0.75,
    sourceUrl: 'https://docs.mistral.ai/inference/pricing',
  },
  {
    id: 'mistral-small-latest', provider: 'mistral', label: 'Mistral Small', tier: 'small',
    inputPerMillion: 0.1, outputPerMillion: 0.3, cacheInputPerMillion: null,
    batchInputPerMillion: 0.05, batchOutputPerMillion: 0.15,
    sourceUrl: 'https://docs.mistral.ai/inference/pricing',
  },
  {
    id: 'deepseek-chat', provider: 'deepseek', label: 'DeepSeek-V3', tier: 'mid',
    inputPerMillion: 0.28, outputPerMillion: 1.68, cacheInputPerMillion: 0.028,
    batchInputPerMillion: null, batchOutputPerMillion: null,
    sourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
  },
  {
    id: 'deepseek-flash', provider: 'deepseek', label: 'DeepSeek Flash', tier: 'small',
    inputPerMillion: 0.15, outputPerMillion: 0.6, cacheInputPerMillion: 0.003,
    batchInputPerMillion: null, batchOutputPerMillion: null,
    sourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
  },
  {
    id: 'deepseek-reasoner', provider: 'deepseek', label: 'DeepSeek-R1', tier: 'flagship',
    inputPerMillion: 0.55, outputPerMillion: 2.19, cacheInputPerMillion: 0.14,
    batchInputPerMillion: null, batchOutputPerMillion: null,
    sourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
  },
]

export function findModel(provider: string, modelId: string): ModelPricing | undefined {
  return MODEL_PRICING.find((model) => model.provider === provider && model.id === modelId)
}

export function findProviderModel(provider: string, tier: PricingTier): ModelPricing | undefined {
  return MODEL_PRICING.find((model) => model.provider === provider && model.tier === tier)
}
