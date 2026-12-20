import { MODEL_TIERS, type ModelOption, type Provider } from './types'

/** Editable catalog. Names are labels only; pricing lives in the backend catalog. */
export const MODELS: ModelOption[] = [
  { id: 'gpt-6.3-astra', provider: 'openai', label: 'GPT-6.3 Astra', tier: 'flagship' },
  { id: 'gpt-6.2-sol', provider: 'openai', label: 'GPT-6.2 Sol', tier: 'mid' },
  { id: 'gpt-6-luna', provider: 'openai', label: 'GPT-6 Luna', tier: 'small' },
  { id: 'claude-opus-5-5', provider: 'anthropic', label: 'Claude Opus 5.5', tier: 'flagship' },
  { id: 'claude-sonnet-5-5', provider: 'anthropic', label: 'Claude Sonnet 5.5', tier: 'mid' },
  { id: 'claude-haiku-4-5', provider: 'anthropic', label: 'Claude Haiku 4.5', tier: 'small' },
  { id: 'gemini-4-carbon', provider: 'google', label: 'Gemini Carbon', tier: 'flagship' },
  { id: 'gemini-3.8-flash', provider: 'google', label: 'Gemini 3.8 Flash', tier: 'mid' },
  {
    id: 'gemini-3.5-flash-lite',
    provider: 'google',
    label: 'Gemini 3.5 Flash-Lite',
    tier: 'small',
  },
  { id: 'mistral-large-4', provider: 'mistral', label: 'Mistral Large 4', tier: 'flagship' },
  { id: 'mistral-5-flash', provider: 'mistral', label: 'Mistral 5 Flash', tier: 'mid' },
  { id: 'mistral-5-nano', provider: 'mistral', label: 'Mistral 5 Nano', tier: 'small' },
  { id: 'deepseek-v4-pro', provider: 'deepseek', label: 'DeepSeek V4 Pro', tier: 'flagship' },
  { id: 'deepseek-flash', provider: 'deepseek', label: 'DeepSeek V4.1 Flash', tier: 'small' },
  { id: 'llama-405b', provider: 'open-weight', label: 'Llama 405B', tier: 'flagship' },
  { id: 'llama-70b', provider: 'open-weight', label: 'Llama 70B', tier: 'mid' },
  { id: 'llama-8b', provider: 'open-weight', label: 'Llama 8B', tier: 'small' },
]

export const modelsFor = (provider: Provider) =>
  MODEL_TIERS.flatMap((t) => MODELS.filter((m) => m.provider === provider && m.tier === t))

export const defaultModelId = (provider: Provider) => modelsFor(provider)[0].id

export const isModelOf = (provider: Provider, modelId: string) =>
  MODELS.some((m) => m.provider === provider && m.id === modelId)
