import { MODEL_TIERS, type ModelOption, type Provider } from './types'

/** Editable catalog. Names are labels only; pricing lives in the cost module. */
export const MODELS: ModelOption[] = [
  { id: 'gpt-5', provider: 'openai', label: 'GPT-5', tier: 'flagship' },
  { id: 'gpt-5-mini', provider: 'openai', label: 'GPT-5 mini', tier: 'mid' },
  { id: 'gpt-5-nano', provider: 'openai', label: 'GPT-5 nano', tier: 'small' },
  { id: 'claude-opus-4-1', provider: 'anthropic', label: 'Claude Opus 4.1', tier: 'flagship' },
  { id: 'claude-sonnet-4-5', provider: 'anthropic', label: 'Claude Sonnet 4.5', tier: 'mid' },
  { id: 'claude-haiku-4-5', provider: 'anthropic', label: 'Claude Haiku 4.5', tier: 'small' },
  { id: 'gemini-2.5-pro', provider: 'google', label: 'Gemini 2.5 Pro', tier: 'flagship' },
  { id: 'gemini-2.5-flash', provider: 'google', label: 'Gemini 2.5 Flash', tier: 'mid' },
  { id: 'gemini-2.5-flash-lite', provider: 'google', label: 'Gemini 2.5 Flash-Lite', tier: 'small' },
  { id: 'mistral-large-latest', provider: 'mistral', label: 'Mistral Large', tier: 'flagship' },
  { id: 'mistral-medium-latest', provider: 'mistral', label: 'Mistral Medium', tier: 'mid' },
  { id: 'mistral-small-latest', provider: 'mistral', label: 'Mistral Small', tier: 'small' },
  { id: 'deepseek-reasoner', provider: 'deepseek', label: 'DeepSeek-R1', tier: 'flagship' },
  { id: 'deepseek-chat', provider: 'deepseek', label: 'DeepSeek-V3', tier: 'mid' },
  {
    id: 'deepseek-flash',
    provider: 'deepseek',
    label: 'DeepSeek Flash',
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
