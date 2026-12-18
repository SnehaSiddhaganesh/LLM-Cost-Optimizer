import { isModelOf } from './modelCatalog'
import {
  PROVIDERS,
  QUALITY_LEVELS,
  TASK_TYPES,
  type WorkloadErrors,
  type WorkloadFormValues,
  type WorkloadInput,
} from './types'

const fmt = (n: number) => n.toLocaleString('en-US')

function checkInt(raw: string, label: string, min: number, max: number): string | undefined {
  const v = raw.trim()
  if (!v) return `Enter ${label}.`
  if (!/^\d+$/.test(v)) return 'Use whole numbers only, with no commas or decimals.'
  const n = Number(v)
  if (n < min || n > max) return `Enter a value between ${fmt(min)} and ${fmt(max)}.`
}

function checkPct(raw: string, label: string): string | undefined {
  const v = raw.trim()
  if (!v) return `Enter ${label}. Use 0 if none.`
  if (!/^\d+(\.\d{1,2})?$/.test(v)) return 'Enter a number such as 40 or 12.5.'
  if (Number(v) > 100) return 'Percentage cannot be more than 100.'
}

export function validateWorkload(v: WorkloadFormValues): WorkloadErrors {
  const e: WorkloadErrors = {
    monthlyRequests: checkInt(v.monthlyRequests, 'monthly requests', 1, 1_000_000_000),
    inputTokens: checkInt(v.inputTokens, 'average input tokens', 1, 2_000_000),
    outputTokens: checkInt(v.outputTokens, 'average output tokens', 1, 500_000),
    cachePct: checkPct(v.cachePct, 'the repeated prefix percentage'),
    batchPct: checkPct(v.batchPct, 'the batch-eligible percentage'),
  }
  if (!PROVIDERS.includes(v.provider)) e.provider = 'Choose a provider.'
  if (!v.modelId) e.modelId = 'Choose a model.'
  else if (!isModelOf(v.provider, v.modelId)) e.modelId = 'Choose a model from this provider.'
  if (!v.taskType || !TASK_TYPES.includes(v.taskType)) e.taskType = 'Choose a task type.'
  if (!v.quality || !QUALITY_LEVELS.includes(v.quality)) e.quality = 'Choose a quality requirement.'
  return Object.fromEntries(Object.entries(e).filter(([, msg]) => msg)) as WorkloadErrors
}

export const validateAll = (list: WorkloadFormValues[]) =>
  Object.fromEntries(list.map((w) => [w.id, validateWorkload(w)])) as Record<string, WorkloadErrors>

export const countErrors = (all: Record<string, WorkloadErrors>) =>
  Object.values(all).reduce((sum, e) => sum + Object.keys(e).length, 0)

/** Parse a valid form into typed numbers. Returns null if anything is invalid. */
export function toWorkloadInput(v: WorkloadFormValues): WorkloadInput | null {
  if (Object.keys(validateWorkload(v)).length) return null
  return {
    id: v.id,
    provider: v.provider,
    modelId: v.modelId,
    taskType: v.taskType as WorkloadInput['taskType'],
    quality: v.quality as WorkloadInput['quality'],
    monthlyRequests: Number(v.monthlyRequests),
    inputTokens: Number(v.inputTokens),
    outputTokens: Number(v.outputTokens),
    cachePct: Number(v.cachePct),
    batchPct: Number(v.batchPct),
  }
}
