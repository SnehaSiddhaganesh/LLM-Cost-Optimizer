import { defaultModelId, isModelOf } from './modelCatalog'
import {
  PROVIDERS,
  QUALITY_LEVELS,
  TASK_TYPES,
  type WorkloadField,
  type WorkloadFormValues,
} from './types'

export const STORAGE_KEY = 'llm-cost-optimizer:workloads:v1'

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `workload-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function createEmptyWorkload(): WorkloadFormValues {
  return {
    id: createId(),
    provider: 'openai',
    modelId: defaultModelId('openai'),
    taskType: '',
    quality: '',
    monthlyRequests: '',
    inputTokens: '',
    outputTokens: '',
    cachePct: '0',
    batchPct: '0',
    aiExtracted: false,
    aiConfirmed: false,
    inferredFields: [],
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
  const fieldNames: WorkloadField[] = [
    'provider',
    'modelId',
    'monthlyRequests',
    'inputTokens',
    'outputTokens',
    'taskType',
    'quality',
    'cachePct',
    'batchPct',
  ]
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
    aiExtracted:
      r.aiExtracted === true || (Array.isArray(r.inferredFields) && r.inferredFields.length > 0),
    aiConfirmed: r.aiConfirmed === true,
    inferredFields: Array.isArray(r.inferredFields)
      ? r.inferredFields.filter((field): field is WorkloadField =>
          fieldNames.includes(field as WorkloadField),
        )
      : [],
  }
}

export function loadWorkloads(): WorkloadFormValues[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (Array.isArray(parsed) && parsed.length) {
      const ids = new Set<string>()
      return parsed.map((raw) => {
        const workload = sanitize(raw)
        if (ids.has(workload.id)) workload.id = createId()
        ids.add(workload.id)
        return workload
      })
    }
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
