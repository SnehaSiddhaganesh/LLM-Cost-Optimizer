export const PROVIDERS = [
  'openai',
  'anthropic',
  'google',
  'mistral',
  'deepseek',
  'open-weight',
] as const
export type Provider = (typeof PROVIDERS)[number]

export const MODEL_TIERS = ['flagship', 'mid', 'small'] as const
export type ModelTier = (typeof MODEL_TIERS)[number]

export const TASK_TYPES = ['chat', 'extraction', 'summarisation', 'code', 'rag', 'agentic'] as const
export type TaskType = (typeof TASK_TYPES)[number]

export const QUALITY_LEVELS = ['frontier', 'good-enough', 'cheapest'] as const
export type QualityRequirement = (typeof QUALITY_LEVELS)[number]

export const PROVIDER_LABELS: Record<Provider, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  google: 'Google Gemini',
  mistral: 'Mistral',
  deepseek: 'DeepSeek',
  'open-weight': 'Hosted open-weight models',
}
export const TIER_LABELS: Record<ModelTier, string> = {
  flagship: 'Flagship',
  mid: 'Mid-tier',
  small: 'Smallest',
}
export const TASK_LABELS: Record<TaskType, string> = {
  chat: 'Chat',
  extraction: 'Classification / Extraction',
  summarisation: 'Summarisation',
  code: 'Code Generation',
  rag: 'RAG / Q&A',
  agentic: 'Agentic / Multi-step',
}
export const QUALITY_LABELS: Record<QualityRequirement, { title: string; hint: string }> = {
  frontier: { title: 'Must stay frontier', hint: 'Keep top-tier quality' },
  'good-enough': { title: 'Good enough is fine', hint: 'Small quality drops are OK' },
  cheapest: { title: 'Cheapest that works', hint: 'Lowest cost wins' },
}

export interface ModelOption {
  id: string
  provider: Provider
  label: string
  tier: ModelTier
}

/** Raw form state. Numeric fields are strings so users can type freely. */
export interface WorkloadFormValues {
  id: string
  provider: Provider
  modelId: string
  taskType: TaskType | ''
  quality: QualityRequirement | ''
  monthlyRequests: string
  inputTokens: string
  outputTokens: string
  cachePct: string
  batchPct: string
  aiExtracted: boolean
  aiConfirmed: boolean
  inferredFields: WorkloadField[]
}

/** Validated, parsed workload. This is what the cost module will consume. */
export interface WorkloadInput {
  id: string
  provider: Provider
  modelId: string
  taskType: TaskType
  quality: QualityRequirement
  monthlyRequests: number
  inputTokens: number
  outputTokens: number
  /** 0-100: share of input tokens that are an identical, cacheable prefix. */
  cachePct: number
  /** 0-100: share of requests that can wait up to 24h for batch processing. */
  batchPct: number
}

export type WorkloadField = keyof Omit<WorkloadFormValues, 'id'>
export type WorkloadErrors = Partial<Record<WorkloadField, string>>
