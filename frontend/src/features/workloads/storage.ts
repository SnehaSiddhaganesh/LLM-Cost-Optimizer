import { defaultModelId, isModelOf } from './modelCatalog'
import { PROVIDERS, QUALITY_LEVELS, TASK_TYPES, type WorkloadFormValues } from './types'

export const STORAGE_KEY = 'llm-cost-optimizer:workloads:v1'

export function createEmptyWorkload(): WorkloadFormValues {
  return {
    id: crypto.randomUUID(),
    provider: 'openai',
    modelId: defaultModelId('openai'),
    taskType: '',
    quality: '',
    monthlyRequests: '',
    inputTokens: '',
    outputTokens: '',
    cachePct: '0',
    batchPct: '0',
  }
}

const str = (x: unknown) => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : '')

/** Rebuild a row from untrusted stored data, falling back to safe defaults. */
function sanitize(raw: unknown): WorkloadFormValues {
  const base = createEmptyWorkload()
  if (!raw || typeof raw !== 'object') return base
  const r = raw as Record<string, unknown>
  const provider = PROVIDERS.find((p) => p === r.provider) ?? base.provider
  const modelId = isModelOf(provider, str(r.modelId)) ? str(r.modelId) : defaultModelId(provider)
  return {
    id: str(r.id) || base.id,
    provider,
    modelId,
    taskType: TASK_TYPES.find((t) => t === r.taskType) ?? '',
    quality: QUALITY_LEVELS.find((q) => q === r.quality) ?? '',
    monthlyRequests: str(r.monthlyRequests),
    inputTokens: str(r.inputTokens),
    outputTokens: str(r.outputTokens),
    cachePct: str(r.cachePct) || '0',
    batchPct: str(r.batchPct) || '0',
  }
}

export function loadWorkloads(): WorkloadFormValues[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (Array.isArray(parsed) && parsed.length) return parsed.map(sanitize)
  } catch {
    // Corrupt JSON or storage blocked: fall through to a fresh form.
  }
  return [createEmptyWorkload()]
}

export function saveWorkloads(list: WorkloadFormValues[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    // Storage full or unavailable: the form still works, it just won't persist.
  }
}
