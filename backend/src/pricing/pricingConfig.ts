export const PRICING_VERSION = '2026-12-19'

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
    id: 'gpt-6.3-astra',
    provider: 'openai',
    label: 'GPT-6.3 Astra',
    tier: 'flagship',
    inputPerMillion: 8,
    outputPerMillion: 40,
    cacheInputPerMillion: 0.4,
    batchInputPerMillion: 4,
    batchOutputPerMillion: 20,
    sourceUrl: 'https://developers.openai.com/api/docs/pricing',
  },
  {
    id: 'gpt-6.2-sol',
    provider: 'openai',
    label: 'GPT-6.2 Sol',
    tier: 'mid',
    inputPerMillion: 2,
    outputPerMillion: 10,
    cacheInputPerMillion: 0.1,
    batchInputPerMillion: 1,
    batchOutputPerMillion: 5,
    sourceUrl: 'https://developers.openai.com/api/docs/pricing',
  },
  {
    id: 'gpt-6-luna',
    provider: 'openai',
    label: 'GPT-6 Luna',
    tier: 'small',
    inputPerMillion: 0.1,
    outputPerMillion: 0.5,
    cacheInputPerMillion: 0.01,
    batchInputPerMillion: 0.05,
    batchOutputPerMillion: 0.25,
    sourceUrl: 'https://developers.openai.com/api/docs/pricing',
  },
  {
    id: 'claude-opus-5-5',
    provider: 'anthropic',
    label: 'Claude Opus 5.5',
    tier: 'flagship',
    inputPerMillion: 4,
    outputPerMillion: 20,
    cacheInputPerMillion: 0.2,
    batchInputPerMillion: 2,
    batchOutputPerMillion: 10,
    sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
  },
  {
    id: 'claude-sonnet-5-5',
    provider: 'anthropic',
    label: 'Claude Sonnet 5.5',
    tier: 'mid',
    inputPerMillion: 2,
    outputPerMillion: 10,
    cacheInputPerMillion: 0.1,
    batchInputPerMillion: 1,
    batchOutputPerMillion: 5,
    sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
  },
  {
    id: 'claude-haiku-4-5',
    provider: 'anthropic',
    label: 'Claude Haiku 4.5',
    tier: 'small',
    inputPerMillion: 1,
    outputPerMillion: 5,
    cacheInputPerMillion: 0.1,
    batchInputPerMillion: 0.5,
    batchOutputPerMillion: 2.5,
    sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
  },
  {
    id: 'gemini-4-carbon',
    provider: 'google',
    label: 'Gemini Carbon',
    tier: 'flagship',
    inputPerMillion: 4,
    outputPerMillion: 20,
    cacheInputPerMillion: 0.2,
    batchInputPerMillion: 2,
    batchOutputPerMillion: 10,
    sourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
  },
  {
    id: 'gemini-3.8-flash',
    provider: 'google',
    label: 'Gemini 3.8 Flash',
    tier: 'mid',
    inputPerMillion: 0.75,
    outputPerMillion: 3.75,
    cacheInputPerMillion: 0.075,
    batchInputPerMillion: 0.375,
    batchOutputPerMillion: 1.875,
    sourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
  },
  {
    id: 'gemini-3.5-flash-lite',
    provider: 'google',
    label: 'Gemini 3.5 Flash-Lite',
    tier: 'small',
    inputPerMillion: 0.3,
    outputPerMillion: 2.5,
    cacheInputPerMillion: 0.03,
    batchInputPerMillion: 0.15,
    batchOutputPerMillion: 1.25,
    sourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
  },
  {
    id: 'mistral-large-4',
    provider: 'mistral',
    label: 'Mistral Large 4',
    tier: 'flagship',
    inputPerMillion: 0.7,
    outputPerMillion: 2.1,
    cacheInputPerMillion: 0.07,
    batchInputPerMillion: 0.35,
    batchOutputPerMillion: 1.05,
    sourceUrl: 'https://docs.mistral.ai/inference/pricing',
  },
  {
    id: 'mistral-5-flash',
    provider: 'mistral',
    label: 'Mistral 5 Flash',
    tier: 'mid',
    inputPerMillion: 0.21,
    outputPerMillion: 0.6,
    cacheInputPerMillion: 0.025,
    batchInputPerMillion: 0.105,
    batchOutputPerMillion: 0.3,
    sourceUrl: 'https://docs.mistral.ai/inference/pricing',
  },
  {
    id: 'mistral-5-nano',
    provider: 'mistral',
    label: 'Mistral 5 Nano',
    tier: 'small',
    inputPerMillion: 0.105,
    outputPerMillion: 0.3,
    cacheInputPerMillion: 0.0125,
    batchInputPerMillion: 0.0525,
    batchOutputPerMillion: 0.15,
    sourceUrl: 'https://docs.mistral.ai/inference/pricing',
  },
  {
    id: 'deepseek-flash',
    provider: 'deepseek',
    label: 'DeepSeek V4.1 Flash',
    tier: 'small',
    inputPerMillion: 0.3,
    outputPerMillion: 1.2,
    cacheInputPerMillion: 0.006,
    batchInputPerMillion: null,
    batchOutputPerMillion: null,
    sourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
  },
  {
    id: 'deepseek-v4-pro',
    provider: 'deepseek',
    label: 'DeepSeek V4 Pro',
    tier: 'flagship',
    inputPerMillion: 1.32,
    outputPerMillion: 3.96,
    cacheInputPerMillion: 0.044,
    batchInputPerMillion: null,
    batchOutputPerMillion: null,
    sourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing',
  },
]

export function findModel(provider: string, modelId: string): ModelPricing | undefined {
  return MODEL_PRICING.find((model) => model.provider === provider && model.id === modelId)
}

export function findProviderModel(provider: string, tier: PricingTier): ModelPricing | undefined {
  return MODEL_PRICING.find((model) => model.provider === provider && model.tier === tier)
}
