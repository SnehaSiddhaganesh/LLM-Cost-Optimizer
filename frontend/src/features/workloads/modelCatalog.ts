import { MODEL_TIERS, type ModelOption, type Provider } from './types'

/** Editable catalog. Names are labels only; pricing lives in the cost module. */
export const MODELS: ModelOption[] = [
  { id: 'gpt-5', provider: 'openai', label: 'GPT-5', tier: 'flagship' },
  { id: 'gpt-5-mini', provider: 'openai', label: 'GPT-5 mini', tier: 'mid' },
  { id: 'gpt-5-nano', provider: 'openai', label: 'GPT-5 nano', tier: 'small' },
  { id: 'claude-opus', provider: 'anthropic', label: 'Claude Opus', tier: 'flagship' },
  { id: 'claude-sonnet', provider: 'anthropic', label: 'Claude Sonnet', tier: 'mid' },
  { id: 'claude-haiku', provider: 'anthropic', label: 'Claude Haiku', tier: 'small' },
  { id: 'gemini-pro', provider: 'google', label: 'Gemini Pro', tier: 'flagship' },
  { id: 'gemini-flash', provider: 'google', label: 'Gemini Flash', tier: 'mid' },
  { id: 'gemini-flash-lite', provider: 'google', label: 'Gemini Flash-Lite', tier: 'small' },
  { id: 'mistral-large', provider: 'mistral', label: 'Mistral Large', tier: 'flagship' },
  { id: 'mistral-medium', provider: 'mistral', label: 'Mistral Medium', tier: 'mid' },
  { id: 'mistral-small', provider: 'mistral', label: 'Mistral Small', tier: 'small' },
  { id: 'deepseek-r1', provider: 'deepseek', label: 'DeepSeek-R1', tier: 'flagship' },
  { id: 'deepseek-v3', provider: 'deepseek', label: 'DeepSeek-V3', tier: 'mid' },
  {
    id: 'deepseek-r1-distill-8b',
    provider: 'deepseek',
    label: 'DeepSeek-R1 Distill 8B',
    tier: 'small',
  },
  { id: 'llama-405b', provider: 'open-weight', label: 'Llama 405B', tier: 'flagship' },
  { id: 'llama-70b', provider: 'open-weight', label: 'Llama 70B', tier: 'mid' },
  { id: 'llama-8b', provider: 'open-weight', label: 'Llama 8B', tier: 'small' },
]

export const modelsFor = (provider: Provider) =>
  MODEL_TIERS.flatMap((t) => MODELS.filter((m) => m.provider === provider && m.tier === t))

export const defaultModelId = (provider: Provider) => modelsFor(provider)[0].id

export const isModelOf = (provider: Provider, modelId: string) =>
  MODELS.some((m) => m.provider === provider && m.id === modelId)
